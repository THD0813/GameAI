"""
Applies all ATLA 2D cel-shaded style fixes:
1. Cleans watermarks & updates 9 portraits (512x512).
2. Replaces vector-triangle backgrounds (bg_02_glaciers_far, bg_03_ice_cliffs_ships, bg_04_water_tribe_props).
3. Slices 5 new 4x4 spritesheets (Ty Lee, Mai, Jet, Pakku, Suki) cleanly into assets/sprites/.
4. Updates assets/atlas.json and runs build_mobile_assets.py to rebuild WebP + atlas_manifest.js.
"""

import json
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "assets", "ai_raw")
sys.path.insert(0, os.path.join(ROOT, "tools"))
import clean_watermarks as cw
import build_mobile_assets as bma


def process_portraits():
    mapping = {
        "fix_ty_lee_port.png": "ty_lee_portrait.png",
        "fix_mai_port.png": "mai_portrait.png",
        "fix_jet_port.png": "jet_portrait.png",
        "fix_suki_port.png": "suki_portrait.png",
        "fix_pakku_port.png": "pakku_portrait.png",
        "fix_piandao_port.png": "piandao_portrait.png",
        "fix_boulder_port.png": "the_boulder_portrait.png",
        "fix_koh_port.png": "koh_portrait.png",
        "fix_warden_port.png": "warden_portrait.png",
    }
    for src_fn, dst_fn in mapping.items():
        src = os.path.join(RAW, src_fn)
        dst = os.path.join(ROOT, "assets", "portraits", dst_fn)
        im = Image.open(src).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)
        im.save(dst, optimize=True)
        cw.harmonic_inpaint_astroid(dst, 512 - 85, 512 - 85, R=30, iters=70)
    print(f"[OK] Updated {len(mapping)} ATLA-accurate portraits")


def process_backgrounds():
    bg_map = {
        "fix_bg_glaciers.png": "bg_02_glaciers_far.png",
        "fix_bg_ice_cliffs.png": "bg_03_ice_cliffs_ships.png",
    }
    for src_fn, dst_fn in bg_map.items():
        src = os.path.join(RAW, src_fn)
        dst = os.path.join(ROOT, "assets", "backgrounds", dst_fn)
        im = Image.open(src).convert("RGB")
        im.save(dst, optimize=True)
        w, h = im.size
        cw.harmonic_inpaint_astroid(dst, w - 128, h - 128, R=48, iters=90)

    # Replace bg_04_water_tribe_props.png vector placeholder with clean stage1 village art
    v_src = os.path.join(ROOT, "assets", "backgrounds", "bg_stage1_village.png")
    v_dst = os.path.join(ROOT, "assets", "backgrounds", "bg_04_water_tribe_props.png")
    if os.path.isfile(v_src):
        Image.open(v_src).convert("RGB").save(v_dst, optimize=True)
    print("[OK] Replaced 3 vector-triangle backgrounds with 2D ATLA hand-painted art")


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


def slice_4x4(path: str):
    from scipy.ndimage import label
    img = remove_magenta(Image.open(path))
    w, h = img.size
    cw_px, ch_px = w // 4, h // 4
    rows = []
    for r in range(4):
        row = []
        for c in range(4):
            cell = img.crop((c * cw_px, r * ch_px, (c + 1) * cw_px, (r + 1) * ch_px))
            arr = np.array(cell)
            if r == 3 and c == 3:
                sub = arr[-46:, -46:, :]
                if np.mean(sub[:, :, 3] > 20) < 0.45:
                    arr[-42:, -42:, 3] = 0
            # Remove tiny disconnected edge bleeds
            lbl, n = label(arr[:, :, 3] > 20)
            if n > 1:
                counts = np.bincount(lbl.ravel())
                ch, cw2 = arr.shape[:2]
                for cid in range(1, n + 1):
                    if counts[cid] < 260:
                        ys, xs = np.where(lbl == cid)
                        if ys.min() <= 2 or ys.max() >= ch - 3 or xs.min() <= 2 or xs.max() >= cw2 - 3:
                            arr[lbl == cid, 3] = 0
            row.append(Image.fromarray(arr))
        rows.append(row)
    return rows


def fit_cell(cell: Image.Image, fw: int, fh: int, ay: int, target_h: int) -> Image.Image:
    out = Image.new("RGBA", (fw, fh), (0, 0, 0, 0))
    bbox = cell.getbbox()
    if not bbox:
        return out
    crop = cell.crop(bbox)
    cw_px, ch_px = crop.size
    sc = min((fw - 14) / max(1, cw_px), target_h / max(1, ch_px))
    nw, nh = max(1, int(round(cw_px * sc))), max(1, int(round(ch_px * sc)))
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    dx = (fw - nw) // 2
    dy = max(4, ay - nh)
    out.paste(resized, (dx, dy), resized)
    return out


def pack_sheet(row_list, fw: int, fh: int, ay: int, target_h: int, out_path: str):
    sheet = Image.new("RGBA", (fw * 4, fh * len(row_list)), (0, 0, 0, 0))
    for r, row in enumerate(row_list):
        for c, cell in enumerate(row):
            fr = fit_cell(cell, fw, fh, ay, target_h)
            sheet.paste(fr, (c * fw, r * fh), fr)
    # Crisp ink sharpening
    r_ch, g_ch, b_ch, a_ch = sheet.split()
    rgb = Image.merge("RGB", (r_ch, g_ch, b_ch)).filter(ImageFilter.UnsharpMask(radius=0.8, percent=85, threshold=3))
    sr, sg, sb = rgb.split()
    Image.merge("RGBA", (sr, sg, sb, a_ch)).save(out_path, optimize=True)
    print(f"[OK] Saved {os.path.relpath(out_path, ROOT)} ({sheet.size})")


def process_sprites():
    # 1. Ty Lee -> mai_ty_lee_sheet.png (5 rows x 4 cols, 240x240)
    ty_rows = slice_4x4(os.path.join(RAW, "fix_ty_lee_sheet.png"))
    pack_sheet(
        [ty_rows[0], ty_rows[1], ty_rows[2], ty_rows[3], [ty_rows[3][0], ty_rows[3][1], ty_rows[3][2], ty_rows[3][3]]],
        240, 240, 222, 188,
        os.path.join(ROOT, "assets", "sprites", "mai_ty_lee_sheet.png"),
    )

    # 2. Mai -> mai_enemy_sheet.png (5 rows x 4 cols, 240x240)
    mai_rows = slice_4x4(os.path.join(RAW, "fix_mai_sheet.png"))
    pack_sheet(
        [mai_rows[0], mai_rows[1], mai_rows[2], mai_rows[2], mai_rows[3]],
        240, 240, 222, 192,
        os.path.join(ROOT, "assets", "sprites", "mai_enemy_sheet.png"),
    )

    # 3. Jet Boss -> jet_boss_sheet.png (8 rows x 4 cols, 260x260)
    jet_rows = slice_4x4(os.path.join(RAW, "fix_jet_sheet.png"))
    pack_sheet(
        [jet_rows[0], jet_rows[1], jet_rows[2], jet_rows[2], jet_rows[2], jet_rows[1], jet_rows[3], [jet_rows[3][2], jet_rows[3][3], jet_rows[3][3], jet_rows[3][3]]],
        260, 260, 242, 208,
        os.path.join(ROOT, "assets", "sprites", "jet_boss_sheet.png"),
    )

    # 4. Pakku Boss -> pakku_boss_sheet.png (8 rows x 4 cols, 260x260)
    pak_rows = slice_4x4(os.path.join(RAW, "fix_pakku_sheet.png"))
    pack_sheet(
        [pak_rows[0], pak_rows[1], pak_rows[2], pak_rows[3], pak_rows[2], pak_rows[3], pak_rows[3], [pak_rows[3][0], pak_rows[3][1], pak_rows[3][1], pak_rows[3][1]]],
        260, 260, 242, 208,
        os.path.join(ROOT, "assets", "sprites", "pakku_boss_sheet.png"),
    )

    # 5. Suki Assist -> suki_assist_sheet.png (4 rows x 4 cols, 240x240)
    suki_rows = slice_4x4(os.path.join(RAW, "fix_suki_sheet.png"))
    pack_sheet(
        suki_rows,
        240, 240, 222, 192,
        os.path.join(ROOT, "assets", "sprites", "suki_assist_sheet.png"),
    )

    # Update suki_assist animations in atlas.json + clean unused aang_avatar
    atlas_path = os.path.join(ROOT, "assets", "atlas.json")
    with open(atlas_path, "r", encoding="utf-8") as f:
        atlas = json.load(f)
    atlas["sprites"]["suki_assist"] = {
        "path": "assets/sprites/suki_assist_sheet.png",
        "frameW": 240,
        "frameH": 240,
        "anchorY": 222,
        "animations": {
            "idle": {"row": 0, "frames": 4, "fps": 8, "loop": True},
            "run": {"row": 1, "frames": 4, "fps": 11, "loop": True},
            "attack": {"row": 2, "frames": 4, "fps": 12, "loop": False},
            "victory": {"row": 3, "frames": 4, "fps": 8, "loop": False},
        },
    }
    atlas["sprites"].pop("aang_avatar", None)
    with open(atlas_path, "w", encoding="utf-8") as f:
        json.dump(atlas, f, ensure_ascii=False, indent=2)

    stale = os.path.join(ROOT, "assets", "sprites", "aang_avatar_sheet.png")
    if os.path.isfile(stale):
        os.remove(stale)


def main():
    process_portraits()
    process_backgrounds()
    process_sprites()
    bma.main()


if __name__ == "__main__":
    main()

