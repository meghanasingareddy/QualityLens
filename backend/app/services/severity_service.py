"""Severity scoring service for PCB defects.

Uses rule-based logic to compute severity from defect type,
model confidence, and defect area relative to image size.
"""


# Base severity scores: 1=low, 2=medium, 3=high
BASE_SEVERITY = {
    "missing_hole": 3,
    "open_circuit": 3,
    "short": 3,
    "spurious_copper": 2,
    "mouse_bite": 2,
    "spur": 1,
}

SEVERITY_MAP = {1: "low", 2: "medium", 3: "high"}

# Action mapping based on severity and defect type
ACTION_MAP = {
    ("missing_hole", "high"): "reject",
    ("missing_hole", "medium"): "rework",
    ("missing_hole", "low"): "manual_review",
    ("open_circuit", "high"): "reject",
    ("open_circuit", "medium"): "reject",
    ("open_circuit", "low"): "rework",
    ("short", "high"): "reject",
    ("short", "medium"): "reject",
    ("short", "low"): "rework",
    ("spurious_copper", "high"): "reject",
    ("spurious_copper", "medium"): "manual_review",
    ("spurious_copper", "low"): "accept",
    ("mouse_bite", "high"): "rework",
    ("mouse_bite", "medium"): "rework",
    ("mouse_bite", "low"): "accept",
    ("spur", "high"): "rework",
    ("spur", "medium"): "accept",
    ("spur", "low"): "accept",
}


def compute_severity(defect_type: str, confidence: float, bbox_area_ratio: float) -> str:
    """Compute severity from defect type, confidence, and relative bbox area.

    Args:
        defect_type: One of the 6 PCB defect classes.
        confidence: Model confidence score (0.0 to 1.0).
        bbox_area_ratio: Ratio of bounding box area to image area (0.0 to 1.0).

    Returns:
        Severity string: 'low', 'medium', or 'high'.
    """
    score = BASE_SEVERITY.get(defect_type, 2)

    # Boost for high-confidence, large defects
    if confidence > 0.85 and bbox_area_ratio > 0.02:
        score = min(score + 1, 3)

    # Reduce for low-confidence detections
    if confidence < 0.5:
        score = max(score - 1, 1)

    return SEVERITY_MAP[score]


def compute_action(severity: str, defect_type: str) -> str:
    """Determine recommended action based on severity and defect type.

    Args:
        severity: Computed severity ('low', 'medium', 'high').
        defect_type: One of the 6 PCB defect classes.

    Returns:
        Action string: 'accept', 'rework', 'reject', or 'manual_review'.
    """
    return ACTION_MAP.get((defect_type, severity), "manual_review")


def compute_overall_severity(defect_records: list) -> str:
    """Compute overall severity from all defect records.

    Takes the maximum severity across all defects. If no defects, returns 'low'.
    """
    if not defect_records:
        return "low"

    severity_order = {"low": 1, "medium": 2, "high": 3}
    max_severity = max(severity_order.get(d.severity, 1) for d in defect_records)
    reverse_map = {1: "low", 2: "medium", 3: "high"}
    return reverse_map[max_severity]


def compute_overall_action(defect_records: list) -> str:
    """Compute overall action from all defect records.

    Priority: reject > rework > manual_review > accept.
    """
    if not defect_records:
        return "accept"

    action_priority = {"reject": 4, "rework": 3, "manual_review": 2, "accept": 1}
    max_action = max(action_priority.get(d.action, 1) for d in defect_records)
    reverse_map = {4: "reject", 3: "rework", 2: "manual_review", 1: "accept"}
    return reverse_map[max_action]
