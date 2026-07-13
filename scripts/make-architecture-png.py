from html import escape
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PNG_OUT = ROOT / "architecture.png"
SVG_OUT = ROOT / "architecture.svg"

W, H = 1600, 900
BG = "#F7F8FA"
INK = "#19171D"
MUTED = "#4B5563"
PURPLE = "#4A154B"
PURPLE_LIGHT = "#F7EFF8"
BORDER = "#CBD0D6"
WHITE = "#FFFFFF"

PRIMARY_CARDS = [
    (70, 215, 210, 225, "Slack", ["Request", "Questions", "/slackops"], PURPLE, WHITE, "#F3E8FF"),
    (330, 215, 240, 225, "Slack Bolt", ["Commands + mentions", "Loading states", "Block Kit responses"], WHITE, INK, MUTED),
    (620, 215, 240, 225, "MCP Server", ["Typed MCP tools", "Docs + Slack search", "Summary + tasks"], WHITE, INK, MUTED),
    (940, 215, 280, 225, "AI Engine", ["Intent routing", "Evidence synthesis", "Citations + confidence"], PURPLE_LIGHT, INK, MUTED),
    (1300, 215, 230, 225, "Slack", ["Response", "Grounded answers", "Workflow proposals"], PURPLE, WHITE, "#F3E8FF"),
]

RETRIEVAL_CARDS = [
    (120, 560, 270, 220, "Knowledge Base", ["Engineering documents", "Slack history fixture", "Source metadata"]),
    (450, 560, 270, 220, "Vector Store", ["Chunked evidence", "384-d embeddings", "Hybrid retrieval"]),
    (780, 560, 250, 220, "LLM", ["Optional OpenAI", "Grounded generation", "Local fallback"]),
]

PRIMARY_ARROWS = [
    [(280, 327), (330, 327)],
    [(570, 327), (620, 327)],
    [(860, 327), (940, 327)],
    [(1220, 327), (1300, 327)],
]

RETRIEVAL_ARROWS = [
    [(390, 670), (450, 670)],
    [(720, 670), (780, 670)],
    [(1030, 670), (1080, 670), (1080, 440)],
]


def load_font(filename, size):
    font_dir = Path(os.environ.get("WINDIR", "")) / "Fonts"
    try:
        return ImageFont.truetype(str(font_dir / filename), size)
    except OSError:
        return ImageFont.load_default()


TITLE_FONT = load_font("segoeuib.ttf", 48)
SUBTITLE_FONT = load_font("segoeui.ttf", 24)
LANE_FONT = load_font("segoeuib.ttf", 19)
CARD_TITLE_FONT = load_font("segoeuib.ttf", 30)
CARD_BODY_FONT = load_font("segoeui.ttf", 20)


def draw_card(draw, card):
    x, y, width, height, title, lines, fill, title_fill, body_fill = card
    outline = PURPLE if fill == PURPLE_LIGHT else BORDER
    draw.rounded_rectangle(
        (x, y, x + width, y + height),
        radius=14,
        fill=fill,
        outline=outline,
        width=2,
    )
    draw.text((x + 28, y + 30), title, font=CARD_TITLE_FONT, fill=title_fill)
    for index, line in enumerate(lines):
        draw.text((x + 28, y + 88 + index * 38), line, font=CARD_BODY_FONT, fill=body_fill)


def draw_polyline_arrow(draw, points, color):
    draw.line(points, fill=color, width=6, joint="curve")
    end_x, end_y = points[-1]
    prev_x, prev_y = points[-2]
    if end_x > prev_x:
        head = [(end_x, end_y), (end_x - 18, end_y - 10), (end_x - 18, end_y + 10)]
    elif end_x < prev_x:
        head = [(end_x, end_y), (end_x + 18, end_y - 10), (end_x + 18, end_y + 10)]
    elif end_y < prev_y:
        head = [(end_x, end_y), (end_x - 10, end_y + 18), (end_x + 10, end_y + 18)]
    else:
        head = [(end_x, end_y), (end_x - 10, end_y - 18), (end_x + 10, end_y - 18)]
    draw.polygon(head, fill=color)


def render_png():
    image = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(image)

    draw.text((70, 50), "SlackOps AI Architecture", font=TITLE_FONT, fill=INK)
    draw.text(
        (70, 112),
        "An evidence-backed engineering agent built with Slack Bolt, MCP, retrieval, and optional LLM generation.",
        font=SUBTITLE_FONT,
        fill=MUTED,
    )

    draw.text((70, 175), "PRIMARY AGENT FLOW", font=LANE_FONT, fill=PURPLE)
    draw.text((120, 515), "RETRIEVAL & GENERATION", font=LANE_FONT, fill=PURPLE)

    for card in PRIMARY_CARDS:
        draw_card(draw, card)
    for card in RETRIEVAL_CARDS:
        draw_card(draw, (*card, WHITE, INK, MUTED))

    for points in PRIMARY_ARROWS:
        draw_polyline_arrow(draw, points, INK)
    for points in RETRIEVAL_ARROWS:
        draw_polyline_arrow(draw, points, PURPLE)

    image.save(PNG_OUT)


def svg_card(card):
    x, y, width, height, title, lines, fill, title_fill, body_fill = card
    outline = PURPLE if fill == PURPLE_LIGHT else BORDER
    line_svg = "".join(
        f'<text x="{x + 28}" y="{y + 106 + index * 38}" class="card-body" fill="{body_fill}">{escape(line)}</text>'
        for index, line in enumerate(lines)
    )
    return (
        f'<rect x="{x}" y="{y}" width="{width}" height="{height}" rx="14" fill="{fill}" stroke="{outline}" stroke-width="2"/>'
        f'<text x="{x + 28}" y="{y + 58}" class="card-title" fill="{title_fill}">{escape(title)}</text>'
        f'{line_svg}'
    )


def svg_path(points, color, marker):
    commands = [f"M {points[0][0]} {points[0][1]}"]
    for x, y in points[1:]:
        commands.append(f"L {x} {y}")
    return f'<path d="{" ".join(commands)}" fill="none" stroke="{color}" stroke-width="6" stroke-linejoin="round" marker-end="url(#{marker})"/>'


def render_svg():
    primary_cards = "".join(svg_card(card) for card in PRIMARY_CARDS)
    retrieval_cards = "".join(svg_card((*card, WHITE, INK, MUTED)) for card in RETRIEVAL_CARDS)
    primary_arrows = "".join(svg_path(points, INK, "arrow-black") for points in PRIMARY_ARROWS)
    retrieval_arrows = "".join(svg_path(points, PURPLE, "arrow-purple") for points in RETRIEVAL_ARROWS)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title desc">
  <title id="title">SlackOps AI Architecture</title>
  <desc id="desc">Primary flow from Slack through Slack Bolt, MCP, and the AI Engine back to Slack, plus a secondary retrieval flow from the knowledge base through the vector store and LLM into the AI Engine.</desc>
  <defs>
    <marker id="arrow-black" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="{INK}"/>
    </marker>
    <marker id="arrow-purple" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="{PURPLE}"/>
    </marker>
    <style>
      .title {{ font: 700 48px "Segoe UI", Arial, sans-serif; }}
      .subtitle {{ font: 400 24px "Segoe UI", Arial, sans-serif; }}
      .lane {{ font: 700 19px "Segoe UI", Arial, sans-serif; letter-spacing: 1px; }}
      .card-title {{ font: 700 30px "Segoe UI", Arial, sans-serif; }}
      .card-body {{ font: 400 20px "Segoe UI", Arial, sans-serif; }}
    </style>
  </defs>
  <rect width="{W}" height="{H}" fill="{BG}"/>
  <text x="70" y="92" class="title" fill="{INK}">SlackOps AI Architecture</text>
  <text x="70" y="140" class="subtitle" fill="{MUTED}">An evidence-backed engineering agent built with Slack Bolt, MCP, retrieval, and optional LLM generation.</text>
  <text x="70" y="194" class="lane" fill="{PURPLE}">PRIMARY AGENT FLOW</text>
  <text x="120" y="534" class="lane" fill="{PURPLE}">RETRIEVAL &amp; GENERATION</text>
  {primary_arrows}
  {retrieval_arrows}
  {primary_cards}
  {retrieval_cards}
</svg>
'''
    SVG_OUT.write_text(svg, encoding="utf-8")


render_svg()
render_png()
print(f"Wrote {SVG_OUT}")
print(f"Wrote {PNG_OUT}")
