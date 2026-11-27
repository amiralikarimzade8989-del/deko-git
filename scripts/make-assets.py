from pathlib import Path
import sys
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
icons = root / "src-tauri" / "icons"
assets = root / "public"
icons.mkdir(parents=True, exist_ok=True)
assets.mkdir(parents=True, exist_ok=True)
image = Image.new("RGBA", (512, 512))
draw = ImageDraw.Draw(image)
draw.rounded_rectangle((12, 12, 500, 500), radius=113, fill="#181818")
draw.line([(189, 146), (189, 365)], fill="#ffffff", width=26)
draw.line([(189, 288), (323, 178)], fill="#ffffff", width=26)
for x, y in [(189, 141), (189, 371), (323, 179)]:
    draw.ellipse((x - 40, y - 40, x + 40, y + 40), fill="#ffffff")
image.resize((256, 256), Image.Resampling.LANCZOS).save(icons / "icon.png")
image.save(icons / "icon.ico", sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
image.resize((192, 192), Image.Resampling.LANCZOS).save(assets / "logo.png")
if len(sys.argv) > 1:
    mascot = Image.open(sys.argv[1]).convert("RGBA")
    mascot.thumbnail((1150, 850))
    mascot.save(assets / "mascot.webp", quality=88, method=6)
