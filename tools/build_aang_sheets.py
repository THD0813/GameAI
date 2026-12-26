"""
Slices the 3 consistent Aang & Avatar State 4x4 AI sheets into:
  - assets/sprites/aang_sheet.png (9 rows x 4 cols, 240x240)
  - assets/sprites/aang_avatar_sheet.png (4 rows x 4 cols, 240x240)
Updates assets/atlas.json and rebuilds assets/embedded_assets.js.
"""

import base64
import io
import json
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(ROOT, "assets", "ai_raw")
OUT_SPRITES = os.path.join(ROOT, "assets", "sprites")


def remove_magenta(img: Image.Image) -> Image.Image:
    arr = np.array(img.convert("RGBA"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    magenta_score = np.minimum(r, b) - g
    hi, lo = 118.0, 48.0
    alpha = np.clip((hi - magenta_score) / (hi - lo), 0.0, 1.0)

    not_magenta = (b < 105) | (r < 110) | (g > 150) | (r - b > 35) | (b - r > 35)
    alpha = np.where(not_magenta, 1.0, alpha)

    edge_mask = (alpha > 0.01) & (alpha < 0.99)
    if np.any(edge_mask):
        spill = np.maximum(0.0, np.minimum(r, b) - g) * 0.62
        arr[:, :, 0] = np.where(edge_mask, np.maximum(0.0, r - spill * 0.78), r)
        arr[:, :, 2] = np.where(edge_mask, np.maximum(0.0, b - spill * 0.88), b)

    alpha = np.where(alpha < 0.08, 0.0, alpha)
    arr[:, :, 3] = (alpha * 255.0).astype(np.uint8)
    return Image.fromarray(arr.astype(np.uint8), mode="RGBA")


def clean_edge_bleeds(cell: Image.Image) -> Image.Image:
    """Removes small disconnected fragments touching cell borders from neighboring cells."""
    from scipy.ndimage import label
    arr = np.array(cell)
    alpha = arr[:, :, 3] > 20
    lbl, n = label(alpha)
    if n <= 1:
        return cell
    h, w = alpha.shape
    counts = np.bincount(lbl.ravel())
    for cid in range(1, n + 1):
        if counts[cid] < 320:
            ys, xs = np.where(lbl == cid)
            if ys.min() <= 2 or ys.max() >= h - 3 or xs.min() <= 2 or xs.max() >= w - 3:
                arr[lbl == cid, 3] = 0
    return Image.fromarray(arr)


def slice_4x4(path: str, drop_corner_star: bool = True):
    img = remove_magenta(Image.open(path))
    w, h = img.size
    cw, ch = w // 4, h // 4
    rows = []
    for r in range(4):
        row_frames = []
        for c in range(4):
            cell = img.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            if drop_corner_star and r == 3 and c == 3:
                arr = np.array(cell)
                sub = arr[-46:, -46:, :]
                if np.mean(sub[:, :, 3] > 20) < 0.45:
                    arr[-42:, -42:, 3] = 0
                    cell = Image.fromarray(arr)
            cell = clean_edge_bleeds(cell)
            row_frames.append(cell)
        rows.append(row_frames)
    return rows


def fit_to_frame(cell: Image.Image, frame_w: int = 240, frame_h: int = 240, anchor_y: int = 222, target_h: int = 196) -> Image.Image:
    bbox = cell.getbbox()
    out = Image.new("RGBA", (frame_w, frame_h), (0, 0, 0, 0))
    if not bbox:
        return out
    crop = cell.crop(bbox)
    cw, ch = crop.size
    scale = min((frame_w - 14) / max(1, cw), target_h / max(1, ch))
    nw, nh = max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    dx = (frame_w - nw) // 2
    dy = max(4, anchor_y - nh)
    out.paste(resized, (dx, dy), resized)
    return out


def build_sheets():
    base_rows = slice_4x4(os.path.join(RAW_DIR, "aang_v2_base.png"))
    bend_rows = slice_4x4(os.path.join(RAW_DIR, "aang_v2_bending.png"))
    avat_rows = slice_4x4(os.path.join(RAW_DIR, "aang_v2_avatar_state.png"))

    # Normal Aang sheet: 9 rows x 4 cols (240x240)
    # Row 0: idle, Row 1: run, Row 2: jump_glider, Row 3: combo_air
    # Row 4: cast_water, Row 5: cast_earth, Row 6: cast_fire_tornado
    # Row 7: air_scooter (repeat 2 crisp scooter frames smoothly as 4)
    # Row 8: hurt_victory (2 hurt + 2 victory)
    air_scooter_row = [bend_rows[3][0], bend_rows[3][1], bend_rows[3][0], bend_rows[3][1]]
    hurt_victory_row = [bend_rows[3][2], bend_rows[3][2], bend_rows[3][3], bend_rows[3][3]]

    aang_all_rows = [
        base_rows[0],
        base_rows[1],
        base_rows[2],
        base_rows[3],
        bend_rows[0],
        bend_rows[1],
        bend_rows[2],
        air_scooter_row,
        hurt_victory_row,
    ]

    aang_sheet = Image.new("RGBA", (240 * 4, 240 * len(aang_all_rows)), (0, 0, 0, 0))
    for r, row in enumerate(aang_all_rows):
        for c, cell in enumerate(row):
            # Give glider / big VFX rows slightly larger target height so character stays proportional
            th = 204 if r in (2, 3, 4, 5, 6) else 192
            frame = fit_to_frame(cell, 240, 240, 222, th)
            aang_sheet.paste(frame, (c * 240, r * 240), frame)
    aang_out = os.path.join(OUT_SPRITES, "aang_sheet.png")
    aang_sheet.save(aang_out, optimize=True)
    print(f"[OK] Saved {aang_out} ({aang_sheet.size})")

    # Dedicated Avatar State sheet: 4 rows x 4 cols (240x240)
    # Row 0: idle / avatar_state (levitating four-elements ring)
    # Row 1: run / jump_glider (hovering forward wind dash)
    # Row 2: combo_air / cast_* (cosmic four-elements attacks)
    # Row 3: air_scooter / vortex (elemental sphere vortex)
    avatar_sheet = Image.new("RGBA", (240 * 4, 240 * 4), (0, 0, 0, 0))
    for r, row in enumerate(avat_rows):
        for c, cell in enumerate(row):
            frame = fit_to_frame(cell, 240, 240, 222, 206)
            avatar_sheet.paste(frame, (c * 240, r * 240), frame)
    avatar_out = os.path.join(OUT_SPRITES, "aang_avatar_sheet.png")
    avatar_sheet.save(avatar_out, optimize=True)
    print(f"[OK] Saved {avatar_out} ({avatar_sheet.size})")

    # Update atlas.json
    atlas_path = os.path.join(ROOT, "assets", "atlas.json")
    with open(atlas_path, "r", encoding="utf-8") as f:
        atlas = json.load(f)

    atlas["sprites"]["aang"] = {
        "path": "assets/sprites/aang_sheet.png",
        "frameW": 240,
        "frameH": 240,
        "anchorY": 222,
        "animations": {
            "idle": {"row": 0, "frames": 4, "fps": 6, "loop": True},
            "run": {"row": 1, "frames": 4, "fps": 11, "loop": True},
            "jump_glider": {"row": 2, "frames": 4, "fps": 8, "loop": False},
            "combo_air": {"row": 3, "frames": 4, "fps": 14, "loop": False},
            "cast_water": {"row": 4, "frames": 4, "fps": 10, "loop": False},
            "cast_earth": {"row": 5, "frames": 4, "fps": 10, "loop": False},
            "cast_fire_tornado": {"row": 6, "frames": 4, "fps": 10, "loop": False},
            "air_scooter": {"row": 7, "frames": 4, "fps": 12, "loop": True},
            "avatar_state": {"row": 0, "frames": 4, "fps": 8, "loop": True},
            "hurt_victory": {"row": 8, "frames": 4, "fps": 8, "loop": False},
        },
    }

    atlas["sprites"]["aang_avatar"] = {
        "path": "assets/sprites/aang_avatar_sheet.png",
        "frameW": 240,
        "frameH": 240,
        "anchorY": 222,
        "animations": {
            "idle": {"row": 0, "frames": 4, "fps": 8, "loop": True},
            "avatar_state": {"row": 0, "frames": 4, "fps": 8, "loop": True},
            "run": {"row": 1, "frames": 4, "fps": 12, "loop": True},
            "jump_glider": {"row": 1, "frames": 4, "fps": 10, "loop": False},
            "combo_air": {"row": 2, "frames": 4, "fps": 14, "loop": False},
            "cast_water": {"row": 2, "frames": 4, "fps": 11, "loop": False},
            "cast_earth": {"row": 2, "frames": 4, "fps": 11, "loop": False},
            "cast_fire_tornado": {"row": 2, "frames": 4, "fps": 11, "loop": False},
            "air_scooter": {"row": 3, "frames": 4, "fps": 12, "loop": True},
            "hurt_victory": {"row": 0, "frames": 4, "fps": 8, "loop": False},
        },
    }

    with open(atlas_path, "w", encoding="utf-8") as f:
        json.dump(atlas, f, ensure_ascii=False, indent=2)

    # Rebuild embedded_assets.js
    data_uris = {}
    all_paths = set()
    for sp in atlas.get("sprites", {}).values():
        all_paths.add(sp["path"])
    if atlas.get("vfx"):
        all_paths.add(atlas["vfx"]["path"])
    if atlas.get("vfx_extra"):
        all_paths.add(atlas["vfx_extra"]["path"])
    all_paths.update(atlas.get("backgrounds", {}).values())
    all_paths.update(atlas.get("ui", {}).values())
    all_paths.update(atlas.get("portraits", {}).values())

    for rel_path in sorted(all_paths):
        abs_p = os.path.join(ROOT, rel_path.replace("/", os.sep))
        if not os.path.isfile(abs_p):
            continue
        img = Image.open(abs_p)
        buf = io.BytesIO()
        if rel_path.startswith("assets/backgrounds/bg_") or rel_path == "assets/ui/title_keyart.png" or rel_path.startswith("assets/portraits/"):
            img.convert("RGB").save(buf, format="JPEG", quality=88, optimize=True)
            mime = "image/jpeg"
        else:
            img.save(buf, format="PNG", optimize=True)
            mime = "image/png"
        data_uris[rel_path] = f"data:{mime};base64,{base64.b64encode(buf.getvalue()).decode('ascii')}"

    js_out = os.path.join(ROOT, "assets", "embedded_assets.js")
    with open(js_out, "w", encoding="utf-8") as f:
        f.write("// Auto-generated Avatar: The Last Airbender COMPLETE 32-STAGE Studio Mir Bundle\n")
        f.write("window.AVATAR_ATLAS = ")
        json.dump(atlas, f, ensure_ascii=False, indent=2)
        f.write(";\nwindow.AVATAR_DATA_URIS = ")
        json.dump(data_uris, f, ensure_ascii=False)
        f.write(";\n")
    size_mb = os.path.getsize(js_out) / (1024 * 1024)
    print(f"[OK] Rebuilt atlas.json + embedded_assets.js ({size_mb:.2f} MB, {len(data_uris)} assets)")


if __name__ == "__main__":
    build_sheets()
