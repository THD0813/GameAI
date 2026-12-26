"""
Processes AI-generated UI sheets from assets/ai_raw/ into clean transparent PNGs
in assets/ui/, updates assets/atlas.json, and rebuilds assets/embedded_assets.js.
"""

import base64
import io
import json
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(ROOT, "assets", "ai_raw")
OUT_UI = os.path.join(ROOT, "assets", "ui")


def remove_magenta(img: Image.Image) -> Image.Image:
    """Removes solid #FF00FF magenta background while preserving golds, indigos, jades, crimsons."""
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


def keep_largest_component(img: Image.Image) -> Image.Image:
    """Drops tiny isolated watermark specks (e.g. Flow corner sparkle) by keeping main connected mask."""
    arr = np.array(img)
    alpha = arr[:, :, 3] > 20
    h, w = alpha.shape
    # Clear bottom-right 8% corner if disconnected (watermark area)
    # Use simple row/col projection or BFS on downsampled 4x grid for speed
    step = 4
    small = alpha[::step, ::step]
    sh, sw = small.shape
    visited = np.zeros_like(small, dtype=bool)
    best_comp = None
    best_count = 0

    for sy in range(sh):
        for sx in range(sw):
            if small[sy, sx] and not visited[sy, sx]:
                stack = [(sy, sx)]
                visited[sy, sx] = True
                comp = []
                while stack:
                    cy, cx = stack.pop()
                    comp.append((cy, cx))
                    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < sh and 0 <= nx < sw and small[ny, nx] and not visited[ny, nx]:
                            visited[ny, nx] = True
                            stack.append((ny, nx))
                if len(comp) > best_count:
                    best_count = len(comp)
                    best_comp = comp

    if best_comp is not None:
        keep_small = np.zeros_like(small, dtype=bool)
        for cy, cx in best_comp:
            keep_small[cy, cx] = True
        # Dilate 1 cell on small grid so edges aren't clipped
        padded = np.pad(keep_small, 1, mode="constant")
        dilated = (
            padded[:-2, 1:-1] | padded[2:, 1:-1] | padded[1:-1, :-2] | padded[1:-1, 2:] |
            padded[:-2, :-2] | padded[:-2, 2:] | padded[2:, :-2] | padded[2:, 2:] | keep_small
        )
        keep_full = np.repeat(np.repeat(dilated, step, axis=0), step, axis=1)[:h, :w]
        arr[~keep_full, 3] = 0

    return Image.fromarray(arr, mode="RGBA")


def crop_alpha(img: Image.Image, pad: int = 4) -> Image.Image:
    bbox = img.getbbox()
    if not bbox:
        return img
    x0, y0, x1, y1 = bbox
    x0 = max(0, x0 - pad)
    y0 = max(0, y0 - pad)
    x1 = min(img.width, x1 + pad)
    y1 = min(img.height, y1 + pad)
    return img.crop((x0, y0, x1, y1))


def extract_bar_fill(img: Image.Image) -> Image.Image:
    """Removes pure black background from glowing bar fill and crops tightly to the solid bar."""
    arr = np.array(img.convert("RGB"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    max_c = np.maximum(np.maximum(r, g), b)
    a = np.clip((max_c - 12.0) / 110.0, 0.0, 1.0)
    a = np.where(max_c < 14.0, 0.0, a)
    out = np.zeros((arr.shape[0], arr.shape[1], 4), dtype=np.uint8)
    out[:, :, 0] = np.clip(r, 0, 255).astype(np.uint8)
    out[:, :, 1] = np.clip(g, 0, 255).astype(np.uint8)
    out[:, :, 2] = np.clip(b, 0, 255).astype(np.uint8)
    out[:, :, 3] = (a * 255.0).astype(np.uint8)
    res = Image.fromarray(out, mode="RGBA")
    # Crop tightly to high-alpha core (>180) so outer glow doesn't inflate bar height
    core = np.array(res)[:, :, 3] > 175
    ys, xs = np.where(core)
    if len(ys) > 0:
        res = res.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    return res


def process_all():
    os.makedirs(OUT_UI, exist_ok=True)
    results = {}

    # 1. HUD Frame
    hud_raw = Image.open(os.path.join(RAW_DIR, "ui_hud_frame.png"))
    hud = crop_alpha(keep_largest_component(remove_magenta(hud_raw)))
    hud.save(os.path.join(OUT_UI, "hud_frame.png"), optimize=True)
    results["hud_frame"] = ("assets/ui/hud_frame.png", hud.size)

    # 2. Boss Bar Frame
    boss_raw = Image.open(os.path.join(RAW_DIR, "ui_boss_bar.png"))
    boss = crop_alpha(keep_largest_component(remove_magenta(boss_raw)))
    boss.save(os.path.join(OUT_UI, "boss_bar_frame.png"), optimize=True)
    results["boss_bar_frame"] = ("assets/ui/boss_bar_frame.png", boss.size)

    # 3. Scroll & Card Kit (2x2 sheet)
    kit_raw = Image.open(os.path.join(RAW_DIR, "ui_scroll_cards.png"))
    kw, kh = kit_raw.size

    dialogue = crop_alpha(keep_largest_component(remove_magenta(kit_raw.crop((0, 0, int(kw * 0.61), int(kh * 0.43))))))
    dialogue.save(os.path.join(OUT_UI, "dialogue_scroll.png"), optimize=True)
    results["dialogue_scroll"] = ("assets/ui/dialogue_scroll.png", dialogue.size)

    signpost = crop_alpha(keep_largest_component(remove_magenta(kit_raw.crop((int(kw * 0.61), 0, kw, int(kh * 0.66))))))
    signpost.save(os.path.join(OUT_UI, "signpost_card.png"), optimize=True)
    results["signpost_card"] = ("assets/ui/signpost_card.png", signpost.size)

    stage_card = crop_alpha(keep_largest_component(remove_magenta(kit_raw.crop((0, int(kh * 0.41), int(kw * 0.51), kh)))))
    stage_card.save(os.path.join(OUT_UI, "stage_card.png"), optimize=True)
    results["stage_card"] = ("assets/ui/stage_card.png", stage_card.size)

    skill_slot = crop_alpha(keep_largest_component(remove_magenta(kit_raw.crop((int(kw * 0.50), int(kh * 0.63), int(kw * 0.67), kh)))))
    skill_slot.save(os.path.join(OUT_UI, "skill_slot.png"), optimize=True)
    results["skill_slot"] = ("assets/ui/skill_slot.png", skill_slot.size)

    btn_plaque = crop_alpha(keep_largest_component(remove_magenta(kit_raw.crop((int(kw * 0.66), int(kh * 0.65), kw, kh)))))
    btn_plaque.save(os.path.join(OUT_UI, "button_plaque.png"), optimize=True)
    results["button_plaque"] = ("assets/ui/button_plaque.png", btn_plaque.size)

    # 4. Energy Bar Fills
    fills_raw = Image.open(os.path.join(RAW_DIR, "ui_bar_fills.png"))
    fw, fh = fills_raw.size

    hp_fill = extract_bar_fill(fills_raw.crop((0, 0, fw, int(fh * 0.34))))
    hp_fill.save(os.path.join(OUT_UI, "hp_fill.png"), optimize=True)
    results["hp_fill"] = ("assets/ui/hp_fill.png", hp_fill.size)

    chi_fill = extract_bar_fill(fills_raw.crop((0, int(fh * 0.34), fw, int(fh * 0.66))))
    chi_fill.save(os.path.join(OUT_UI, "chi_fill.png"), optimize=True)
    results["chi_fill"] = ("assets/ui/chi_fill.png", chi_fill.size)

    boss_fill = extract_bar_fill(fills_raw.crop((0, int(fh * 0.66), fw, fh)))
    boss_fill.save(os.path.join(OUT_UI, "boss_fill.png"), optimize=True)
    results["boss_fill"] = ("assets/ui/boss_fill.png", boss_fill.size)

    for k, (path, sz) in results.items():
        print(f"  [UI] {k}: {path} -> {sz[0]}x{sz[1]}")

    # 5. Update atlas.json preserving all existing assets
    atlas_path = os.path.join(ROOT, "assets", "atlas.json")
    with open(atlas_path, "r", encoding="utf-8") as f:
        atlas = json.load(f)

    for k, (rel_path, _) in results.items():
        atlas["ui"][k] = rel_path

    with open(atlas_path, "w", encoding="utf-8") as f:
        json.dump(atlas, f, ensure_ascii=False, indent=2)

    # 6. Rebuild assets/embedded_assets.js from atlas.json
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
            print(f"[WARN] Missing asset: {rel_path}")
            continue
        img = Image.open(abs_p)
        buf = io.BytesIO()
        if rel_path.startswith("assets/backgrounds/bg_") or rel_path == "assets/ui/title_keyart.png" or rel_path.startswith("assets/portraits/"):
            img.convert("RGB").save(buf, format="JPEG", quality=88, optimize=True)
            mime = "image/jpeg"
        else:
            img.save(buf, format="PNG", optimize=True)
            mime = "image/png"
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        data_uris[rel_path] = f"data:{mime};base64,{b64}"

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
    process_all()

