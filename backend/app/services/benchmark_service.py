import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote

import httpx
from fastapi import HTTPException

from app.db.models import PullRequest
from app.services.github_service import github_for_repository

BENCHMARK_METHOD = "python-ast-v1"
MAX_FILES = 12
MAX_SOURCE_BYTES = 64 * 1024
SHA_PATTERN = re.compile(r"[0-9a-f]{40}", re.IGNORECASE)


def fetch_benchmark_inputs(pr: PullRequest):
    github = github_for_repository(pr.repository)
    pull_url = f"{github.base_url}/repos/{pr.repository.full_name}/pulls/{pr.pr_number}"

    try:
        with httpx.Client(timeout=8, headers=github._headers()) as client:
            metadata = client.get(pull_url).raise_for_status().json()
            base, head = metadata["base"], metadata["head"]
            base_sha, head_sha = base["sha"], head["sha"]
            if head_sha != pr.head_sha:
                raise HTTPException(409, "The PR head changed on GitHub. Sync the repository before benchmarking.")
            if not all(SHA_PATTERN.fullmatch(sha) for sha in (base_sha, head_sha)):
                raise HTTPException(422, "GitHub did not provide both commit SHAs.")
            if not base.get("repo") or not head.get("repo"):
                raise HTTPException(422, "Both source repositories must be available for comparison.")

            changes = client.get(f"{pull_url}/files", params={"per_page": 100}).raise_for_status()
            if "next" in changes.links:
                raise HTTPException(422, "Benchmarking supports PRs with at most 100 changed files.")
            paths = [
                (change.get("previous_filename", change["filename"]), change["filename"])
                for change in changes.json()
                if change["status"] in {"modified", "renamed"}
                and change["filename"].endswith(".py")
                and change.get("previous_filename", change["filename"]).endswith(".py")
            ]
            if not 1 <= len(paths) <= MAX_FILES:
                raise HTTPException(422, f"Benchmarking requires 1 to {MAX_FILES} changed Python files present in both commits.")

            def fetch_source(item):
                revision, path = item
                repo = revision["repo"]["full_name"]
                if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repo):
                    raise HTTPException(422, "GitHub returned an invalid repository name.")
                url = f"{github.base_url}/repos/{repo}/contents/{quote(path)}"
                source = bytearray()
                with client.stream("GET", url, params={"ref": revision["sha"]},
                                   headers={"Accept": "application/vnd.github.raw+json"}) as response:
                    response.raise_for_status()
                    for chunk in response.iter_bytes():
                        if len(source) + len(chunk) > MAX_SOURCE_BYTES:
                            raise HTTPException(422, "A Python file exceeds the 64 KiB benchmark limit.")
                        source.extend(chunk)
                return source.decode("utf-8-sig")

            with ThreadPoolExecutor(max_workers=4) as workers:
                pairs = list(workers.map(fetch_source, [(base, old) for old, _ in paths] + [(head, new) for _, new in paths]))
            current = client.get(pull_url).raise_for_status().json()
            if (current["base"]["sha"], current["head"]["sha"]) != (base_sha, head_sha):
                raise HTTPException(409, "The PR changed during the benchmark. Sync and try again.")
            return base_sha, head_sha, pairs[:len(paths)], pairs[len(paths):]
    except UnicodeError as exc:
        raise HTTPException(422, "Benchmarking supports UTF-8 Python files.") from exc
    except (httpx.HTTPError, ValueError, KeyError, TypeError) as exc:
        raise HTTPException(502, "Could not read both GitHub revisions. Check repository access and retry.") from exc


def measure_pull_request(pr: PullRequest) -> dict:
    base_sha, head_sha, before, after = fetch_benchmark_inputs(pr)
    try:
        proc = subprocess.run(
            [sys.executable, "-I", str(Path(__file__).with_name("benchmark_worker.py"))],
            input=json.dumps([before, after]), capture_output=True, text=True, timeout=20, check=True,
        )
        base_ms, head_ms, base_mb, head_mb = json.loads(proc.stdout)
    except subprocess.TimeoutExpired as exc:
        raise HTTPException(422, "The benchmark exceeded the measurement time limit.") from exc
    except subprocess.CalledProcessError as exc:
        raise HTTPException(422, "The runtime could not parse Python source from both commits.") from exc

    latency_change = round((head_ms / base_ms - 1) * 100, 2)
    memory_change = round((head_mb / base_mb - 1) * 100, 2)
    regression = latency_change > 10 or memory_change > 12
    verdict = "regression" if regression else "improved" if latency_change < -5 else "stable"
    return {
        "base_sha": base_sha,
        "head_sha": head_sha,
        "base_latency_ms": base_ms,
        "pr_latency_ms": head_ms,
        "latency_change_pct": latency_change,
        "base_memory_mb": base_mb,
        "pr_memory_mb": head_mb,
        "memory_change_pct": memory_change,
        "regression_detected": regression,
        "summary_verdict": verdict,
        "test_cases_count": len(before),
        "suites": [{
            "name": "Python AST parsing",
            "base_ms": base_ms,
            "pr_ms": head_ms,
            "delta_pct": latency_change,
            "memory_mb": head_mb,
            "status": "regression" if regression else "passed",
        }],
    }
