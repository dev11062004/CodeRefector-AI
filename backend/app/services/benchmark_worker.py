"""Measure parsing in a fresh process. Repository source is parsed as data."""
import ast
import json
import statistics
import sys
import time
import tracemalloc


def parse(sources):
    for source in sources:
        ast.parse(source)


def measure(before, after):
    inputs = (before, after)
    samples = ([], [])
    peaks = []
    for sources in inputs:
        parse(sources)
    for round_number in range(15):
        for side in (round_number % 2, (round_number + 1) % 2):
            start = time.perf_counter_ns()
            parse(inputs[side])
            samples[side].append((time.perf_counter_ns() - start) / 1_000_000)
    for sources in inputs:
        tracemalloc.start()
        try:
            parse(sources)
            peaks.append(tracemalloc.get_traced_memory()[1] / (1024 * 1024))
        finally:
            tracemalloc.stop()
    return [statistics.median(values) for values in samples] + peaks


if __name__ == "__main__":
    print(json.dumps(measure(*json.load(sys.stdin))))
