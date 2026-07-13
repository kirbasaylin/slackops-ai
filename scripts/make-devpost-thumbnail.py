from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "devpost-thumbnail.png"
W, H = 1500, 1000

PURPLE = "#4a154b"
INK = "#1d1c1d"
MUTED = "#595a61"
GREEN = "#2eb67d"
BLUE = "#36c5f0"
RED = "#e01e5a"
PANEL = "#1b1c21"


def font(size, bold=False):
    family = "segoeuib.ttf" if bold else "segoeui.ttf"
    return ImageFont.truetype(str(Path("C:/Windows/Fonts") / family), size)


def text(draw, xy, value, size, color=INK, bold=False, anchor=None):
    draw.text(xy, value, font=font(size, bold), fill=color, anchor=anchor)


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def check(draw, x, y, color=GREEN):
    draw.ellipse((x, y, x + 18, y + 18), fill=color)
    draw.line((x + 5, y + 9, x + 8, y + 13, x + 14, y + 5), fill="white", width=2, joint="curve")


def pill(draw, y, label, color, icon="check"):
    rounded(draw, (86, y, 368, y + 58), 7, "white", "#d7d8dc", 2)
    draw.ellipse((105, y + 19, 125, y + 39), fill=color)
    if icon == "check":
        draw.line((110, y + 29, 114, y + 33, 120, y + 25), fill="white", width=2, joint="curve")
    elif icon == "alert":
        draw.line((115, y + 24, 115, y + 31), fill="white", width=2)
        draw.ellipse((114, y + 34, 116, y + 36), fill="white")
    else:
        draw.line((110, y + 29, 120, y + 29), fill="white", width=2)
        draw.line((116, y + 25, 120, y + 29, 116, y + 33), fill="white", width=2, joint="curve")
    text(draw, (136, y + 29), label, 20, "#29282d", True, "lm")


image = Image.new("RGB", (W, H), "#f5f6f7")
draw = ImageDraw.Draw(image)
draw.rectangle((0, 0, W, 18), fill=PURPLE)

# Brand row
rounded(draw, (86, 76, 158, 148), 14, PURPLE)
draw.rounded_rectangle((104, 93, 119, 131), radius=7, fill="white")
draw.rounded_rectangle((125, 93, 140, 131), radius=7, fill="#cdbbd0")
draw.ellipse((104, 93, 119, 108), fill=BLUE)
draw.ellipse((125, 116, 140, 131), fill=GREEN)
text(draw, (182, 112), "SlackOps AI", 34, INK, True, "lm")
rounded(draw, (1246, 86, 1414, 136), 25, "white", "#d9dadd", 2)
draw.ellipse((1276, 104, 1290, 118), fill=GREEN)
text(draw, (1301, 111), "LIVE IN SLACK", 18, "#35343a", True, "lm")

# Headline
text(draw, (86, 208), "MCP-POWERED ENGINEERING AGENT", 25, PURPLE, True)
text(draw, (86, 277), "Turn scattered engineering context", 58, INK, True)
text(draw, (86, 345), "into evidence-backed action.", 58, INK, True)
text(draw, (86, 421), "Cited answers, blocker detection, ownership discovery, and workflow proposals.", 26, MUTED)

# Value pills
pill(draw, 496, "CITED ANSWERS", GREEN)
pill(draw, 572, "BLOCKER INTELLIGENCE", RED, "alert")
pill(draw, 648, "WORKFLOW ACTIONS", BLUE, "arrow")
text(draw, (86, 768), "Built with Slack Bolt + MCP + RAG", 21, "#64656b")

# Agent response card and subtle shadow
rounded(draw, (438, 496, 1426, 912), 10, "#d9dadd")
rounded(draw, (426, 482, 1414, 898), 8, PANEL)
rounded(draw, (426, 482, 1414, 548), 8, PURPLE)
draw.rectangle((426, 540, 1414, 548), fill=PURPLE)
draw.ellipse((445, 500, 475, 530), fill="white")
text(draw, (488, 515), "SlackOps AI Answer", 24, "white", True, "lm")
rounded(draw, (1219, 499, 1384, 533), 17, "#2f0e30")
text(draw, (1301, 516), "HIGH CONFIDENCE", 16, "white", True, "mm")

text(draw, (460, 581), "Agent Activity", 22, "white", True)
activities = [
    "Understanding request",
    "Calling MCP tool: search_documents()",
    "Retrieving engineering evidence",
    "Generating grounded recommendation",
]
for index, activity in enumerate(activities):
    y = 623 + index * 39
    check(draw, 460, y - 9)
    text(draw, (490, y), activity, 19, "#e8e8ea", anchor="lm")

draw.line((936, 580, 936, 860), fill="#44454c", width=2)
text(draw, (974, 581), "Engineering evidence", 22, "white", True)
text(draw, (974, 626), "Likely motor controller shutdown cause:", 18, "#bfc0c5")
text(draw, (974, 665), "Aggressive phase-current debounce", 22, "white", True)
text(draw, (974, 700), "under battery ripple during yaw correction.", 17, "#d4d4d7")

for y, source, title in (
    (742, "SOURCE 1", "Motor Controller Failure Analysis MC-417"),
    (808, "SOURCE 2", "Test Report TR-88"),
):
    rounded(draw, (974, y, 1378, y + 52), 6, "#2b2c32", "#4c4d55")
    text(draw, (994, y + 10), source, 14, "#b9bac0", True)
    text(draw, (994, y + 31), title, 16, "white")

text(draw, (750, 958), "AN AI TEAMMATE, NOT JUST A CHATBOT", 20, PURPLE, True, "mm")

image.save(OUT, format="PNG", optimize=True)
print(f"Created {OUT} ({W}x{H})")
