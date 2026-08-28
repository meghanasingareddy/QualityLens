"""Explanation service for PCB defects.

Generates inspector-friendly plain-language explanations and
cause hypotheses using template-based text generation.
"""

EXPLANATION_TEMPLATES = {
    "missing_hole": {
        "explanation": (
            "A drill hole is missing at the detected region (position ~{x:.0f}, {y:.0f}). "
            "This can prevent proper component mounting and may cause assembly failure."
        ),
        "cause": (
            "Likely caused by drill bit breakage, misalignment in CNC drilling, "
            "or an error in the CAM data. Check drill tool inventory and alignment calibration."
        ),
    },
    "mouse_bite": {
        "explanation": (
            "Irregular edge erosion detected near position (~{x:.0f}, {y:.0f}), "
            "resembling a mouse bite pattern. The trace edge appears jagged or notched."
        ),
        "cause": (
            "Typically caused by imprecise depanelization, V-groove routing issues, "
            "or mechanical handling damage. Inspect routing parameters and panel separation process."
        ),
    },
    "open_circuit": {
        "explanation": (
            "A broken or disconnected trace is detected near position (~{x:.0f}, {y:.0f}), "
            "causing an open circuit. This will prevent electrical continuity."
        ),
        "cause": (
            "May result from over-etching, mechanical damage during handling, "
            "or contaminated photoresist. Review etching bath concentration and timing."
        ),
    },
    "short": {
        "explanation": (
            "An unintended copper connection is detected between adjacent traces "
            "near position (~{x:.0f}, {y:.0f}). This creates a short circuit."
        ),
        "cause": (
            "Likely caused by under-etching, solder bridging, or contamination "
            "during the plating process. Check etching parameters and cleanliness protocols."
        ),
    },
    "spur": {
        "explanation": (
            "A small copper protrusion is detected near position (~{x:.0f}, {y:.0f}). "
            "This is a minor spur that may not affect board function at current size."
        ),
        "cause": (
            "Usually caused by minor etching irregularities, resist pinholes, "
            "or particle contamination during exposure. Monitor for recurrence."
        ),
    },
    "spurious_copper": {
        "explanation": (
            "Unexpected copper residue is detected near position (~{x:.0f}, {y:.0f}). "
            "This isolated copper fragment may cause unintended connections."
        ),
        "cause": (
            "May result from incomplete etching, copper splash during panel cutting, "
            "or film defects in the photoresist layer. Inspect etching completeness."
        ),
    },
}

# Confidence-based modifiers
CONFIDENCE_NOTES = {
    "high": " Detection confidence is high ({confidence:.0%}).",
    "medium": " Detection confidence is moderate ({confidence:.0%}); manual verification recommended.",
    "low": " Detection confidence is low ({confidence:.0%}); this may be a false positive — please verify.",
}


def generate_explanation(
    defect_type: str,
    bbox: tuple[float, float, float, float],
    confidence: float,
) -> tuple[str, str]:
    """Generate a plain-language explanation and cause hypothesis for a defect.

    Args:
        defect_type: One of the 6 PCB defect classes.
        bbox: Bounding box as (x1, y1, x2, y2).
        confidence: Model confidence score (0.0 to 1.0).

    Returns:
        Tuple of (explanation, cause_hypothesis).
    """
    template = EXPLANATION_TEMPLATES.get(defect_type, {
        "explanation": "A defect of type '{defect_type}' was detected near position (~{x:.0f}, {y:.0f}).",
        "cause": "Cause analysis not available for this defect type.",
    })

    # Compute center of bounding box for position reference
    x_center = (bbox[0] + bbox[2]) / 2
    y_center = (bbox[1] + bbox[3]) / 2

    explanation = template["explanation"].format(
        x=x_center, y=y_center, defect_type=defect_type
    )

    # Add confidence note
    if confidence >= 0.8:
        conf_note = CONFIDENCE_NOTES["high"]
    elif confidence >= 0.5:
        conf_note = CONFIDENCE_NOTES["medium"]
    else:
        conf_note = CONFIDENCE_NOTES["low"]

    explanation += conf_note.format(confidence=confidence)

    cause = template["cause"]

    return explanation, cause
