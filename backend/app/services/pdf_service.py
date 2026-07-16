"""
pdf_service.py
---------------
Generates a downloadable, patient-friendly PDF summary of the AI analysis
using ReportLab: overall summary, each detected entity's plain-language
explanation, and the educational disclaimer.
"""

from pathlib import Path
from datetime import datetime

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
)

from app.config import settings

SEVERITY_COLORS = {
    "normal": colors.HexColor("#16a34a"),
    "mild": colors.HexColor("#eab308"),
    "moderate": colors.HexColor("#f97316"),
    "severe": colors.HexColor("#dc2626"),
}

CATEGORY_LABELS = {
    "biomarker": "Biomarker",
    "disease": "Condition",
    "medicine": "Medicine",
}


def _styles():
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            "SSTitle", parent=styles["Title"], textColor=colors.HexColor("#4f46e5")
        )
    )
    styles.add(
        ParagraphStyle(
            "SSHeading", parent=styles["Heading2"], textColor=colors.HexColor("#312e81"),
            spaceBefore=14, spaceAfter=6,
        )
    )
    styles.add(
        ParagraphStyle(
            "SSEntityName", parent=styles["Heading3"], textColor=colors.HexColor("#111827"),
        )
    )
    styles.add(ParagraphStyle("SSBody", parent=styles["BodyText"], leading=14))
    styles.add(
        ParagraphStyle(
            "SSDisclaimer", parent=styles["BodyText"], textColor=colors.HexColor("#6b7280"),
            fontSize=8, leading=11,
        )
    )
    return styles


def generate_summary_pdf(report, entities: list) -> str:
    """
    Builds a PDF at settings.GENERATED_DIR/<report_id>.pdf and returns the path.
    `report` is a Report ORM instance; `entities` a list of MedicalEntity instances.
    """
    styles = _styles()
    out_path = Path(settings.GENERATED_DIR) / f"{report.id}.pdf"

    doc = SimpleDocTemplate(
        str(out_path),
        pagesize=A4,
        topMargin=20 * mm,
        bottomMargin=20 * mm,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        title="ScriptSense AI Summary",
    )

    story = []
    story.append(Paragraph("ScriptSense — AI Health Literacy Summary", styles["SSTitle"]))
    story.append(
        Paragraph(
            f"Source file: {report.original_filename} &nbsp;|&nbsp; "
            f"Generated: {datetime.utcnow().strftime('%d %b %Y, %H:%M UTC')}",
            styles["SSBody"],
        )
    )
    story.append(Spacer(1, 8))
    story.append(HRFlowable(width="100%", color=colors.HexColor("#e5e7eb")))
    story.append(Spacer(1, 10))

    story.append(Paragraph("Overall Summary", styles["SSHeading"]))
    story.append(Paragraph(report.ai_summary or "No summary available.", styles["SSBody"]))
    story.append(Spacer(1, 6))
    story.append(Paragraph("General Recommendation", styles["SSHeading"]))
    story.append(Paragraph(report.ai_recommendation or "-", styles["SSBody"]))

    story.append(Paragraph("Detected Findings", styles["SSHeading"]))

    for entity in entities:
        color = SEVERITY_COLORS.get((entity.severity or "normal").lower(), colors.HexColor("#6b7280"))
        badge = f'<font color="{color.hexval()}"><b>[{CATEGORY_LABELS.get(entity.category, entity.category)} · {(entity.severity or "n/a").title()}]</b></font>'
        story.append(Paragraph(f"{entity.name}  {badge}", styles["SSEntityName"]))

        rows = [
            ["Current Value", entity.current_value or "-"],
            ["Normal Range", entity.normal_range or "-"],
        ]
        table = Table(rows, colWidths=[100, 380])
        table.setStyle(
            TableStyle(
                [
                    ("FONTSIZE", (0, 0), (-1, -1), 9),
                    ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#6b7280")),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
                    ("TOPPADDING", (0, 0), (-1, -1), 3),
                ]
            )
        )
        story.append(table)

        if entity.simple_explanation:
            story.append(Paragraph(f"<b>What is it?</b> {entity.simple_explanation}", styles["SSBody"]))
        if entity.why_it_matters:
            story.append(Paragraph(f"<b>Why it matters:</b> {entity.why_it_matters}", styles["SSBody"]))
        if entity.general_advice:
            story.append(Paragraph(f"<b>General advice:</b> {entity.general_advice}", styles["SSBody"]))
        if entity.when_to_consult_doctor:
            story.append(
                Paragraph(f"<b>When to consult a doctor:</b> {entity.when_to_consult_doctor}", styles["SSBody"])
            )
        story.append(Spacer(1, 10))
        story.append(HRFlowable(width="100%", color=colors.HexColor("#f3f4f6")))
        story.append(Spacer(1, 6))

    story.append(Spacer(1, 14))
    story.append(
        Paragraph(
            "Disclaimer: This information is for educational purposes only and does not "
            "replace professional medical advice, diagnosis, or treatment. Always seek the "
            "advice of a qualified physician regarding any medical condition.",
            styles["SSDisclaimer"],
        )
    )

    doc.build(story)
    return str(out_path)
