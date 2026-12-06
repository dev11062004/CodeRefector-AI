from collections import defaultdict
from dataclasses import dataclass
from typing import Literal


@dataclass(frozen=True)
class Observation:
    rule_id: str
    file_path: str
    line_number: int
    severity: str
    message: str

    @property
    def identity(self) -> tuple[str, str, str]:
        return self.rule_id, self.file_path, " ".join(self.message.split())


@dataclass(frozen=True)
class Change:
    status: Literal["introduced", "absent", "retained", "ambiguous"]
    before: list[Observation]
    after: list[Observation]


def compare_findings(
    before: list[Observation], after: list[Observation], *, same_commit: bool,
) -> list[Change]:
    """Compare observations without claiming a fix or inventing a duplicate match."""
    baseline = defaultdict(list)
    comparison = defaultdict(list)
    for observation in before:
        baseline[observation.identity].append(observation)
    for observation in after:
        comparison[observation.identity].append(observation)

    changes = []
    for identity in sorted(baseline.keys() | comparison.keys()):
        older = sorted(baseline[identity], key=lambda item: (item.line_number, item.severity, item.message))
        newer = sorted(comparison[identity], key=lambda item: (item.line_number, item.severity, item.message))
        if same_commit:
            # Only associate findings at the same location when comparing reruns.
            old_lines = defaultdict(list)
            new_lines = defaultdict(list)
            for item in older:
                old_lines[item.line_number].append(item)
            for item in newer:
                new_lines[item.line_number].append(item)
            groups = [(old_lines[line], new_lines[line]) for line in sorted(old_lines.keys() | new_lines.keys())]
        else:
            groups = [(older, newer)]

        for old_items, new_items in groups:
            if not old_items:
                changes.extend(Change("introduced", [], [item]) for item in new_items)
            elif not new_items:
                changes.extend(Change("absent", [item], []) for item in old_items)
            elif len(old_items) == len(new_items) == 1:
                changes.append(Change("retained", old_items, new_items))
            elif same_commit and old_items == new_items:
                changes.extend(Change("retained", [item], [item]) for item in old_items)
            else:
                changes.append(Change("ambiguous", old_items, new_items))

    return changes
