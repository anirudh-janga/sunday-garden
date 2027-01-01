"""Write a labeled 5-up flower gust sheet from capture PNGs and their measured settings."""
import json
from pathlib import Path
import sys

from PIL import Image, ImageDraw, ImageFont

folder = Path(sys.argv[1])
settings = json.loads((folder / "settings.json").read_text())
samples = settings["samples"][0]
width, height = (settings["viewport"][axis] for axis in ("width", "height"))
gap, header, label = 16, 48, 70
panel_width = max(310, width)
sheet = Image.new("RGB", (len(samples) * (panel_width + gap) + gap, header + height + label + gap), "#eee7da")
draw = ImageDraw.Draw(sheet)
def font(name, size):
    try:
        return ImageFont.truetype(name, size)
    except OSError:
        return ImageFont.load_default(size=size)


title_font = font("DejaVuSans-Bold.ttf", 22)
label_font = font("DejaVuSans.ttf", 18)
draw.text((gap, 11), f"{settings['id'].title()} gust  /  {'Far' if settings['far'] else 'Near'}  /  Seed {settings['seed']}  /  {settings['light']}  /  SwiftShader",
          fill="#2b2723", font=title_font)
for i, sample in enumerate(samples):
    x = gap + i * (panel_width + gap)
    phase = sample["phase"]
    with Image.open(folder / f"{settings['id']}-{phase}-1.png") as frame:
        sheet.paste(frame.convert("RGB"), (x + (panel_width - width) // 2, header))
    y = header + height + 10
    draw.text((x, y), f"{phase.title()}  {sample['seconds']:.3f} s  /  Wind {sample['wind']:.2f}",
              fill="#2b2723", font=label_font)
    draw.text((x, y + 25), f"Head {sample['displacement'] * 1000:.2f} mm  /  Root {sample['rootDrift'] * 1000:.3f} mm",
              fill="#2b2723", font=label_font)
sheet.save(folder / "contact-sheet.png")
