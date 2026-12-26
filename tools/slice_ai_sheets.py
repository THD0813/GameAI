"""
Slices ALL AI-generated Studio Mir 2D anime sprite sheets from solid magenta (#FF00FF)
and solid black (#000000) VFX sheets into clean transparent PNG sprite sheets.

Features:
- Per-character locked UNIFORM BODY SCALE (characters never shrink when extending weapons/glider/flames)
- Center-of-mass horizontal alignment on torso band (25%-85% height) so spears/boomerangs/lances never shift feet
- Complete roster:
  Allies: Aang, Katara, Sokka, Toph
  Enemies: Fire Grunt, Firebender, Shield Captain
  Bosses: Prince Zuko, Admiral Zhao, King Bumi, Princess Azula (Blue Fire & Lightning!)
- 5 Cinematic AI Stage Backgrounds:
  Southern Water Tribe Village, Fire Nation Warship Deck, Southern Air Temple, Omashu, Northern Water Tribe Blood Moon
- Generates portraits for Toph, Zhao, Bumi, Azula from their crisp AI sprites + builds atlas.json & embedded_assets.js
"""

import base64
import io
import json
import os
import shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTIFACT_DIR = r"C:\Users\Dell\.gemini\antigravity\brain\9ac87507-9c30-4e29-b02f-287719e281aa"
RAW_DIR = os.path.join(ROOT, "assets", "ai_raw")
OUT_SPRITES = os.path.join(ROOT, "assets", "sprites")
OUT_VFX = os.path.join(ROOT, "assets", "vfx")
OUT_BG = os.path.join(ROOT, "assets", "backgrounds")
OUT_PORTRAITS = os.path.join(ROOT, "assets", "portraits")

SOURCES = {
    "aang_move": "aang_sprite_sheet_1797744329906.jpg",
    "aang_action": "aang_sprite_sheet_fixed_1797744369511.jpg",
    "aang_bending": "aang_sprite_sheet_2_1797744336654.jpg",
    "katara": "katara_sprite_sheet_4x1_v2_1797744379901.jpg",
    "sokka": "sokka_sprite_sheet_4x1_1798250251145.jpg",
    "toph": "toph_sprite_sheet_1798250246098.jpg",
    "fire_grunt": "fire_nation_spear_grunt_spritesheet_v3_1797744433019.jpg",
    "firebender": "fire_nation_soldier_spritesheet_v3_1797744405363.jpg",
    "shield_captain": "fire_nation_shield_captain_spritesheet_v2_1797744388753.jpg",
    "zuko_boss": "zuko_book1_sprite_sheet_v2_1797744372545.jpg",
    "zhao_boss": "zhao_sprite_sheet_v2_1798250330299.jpg",
    "bumi_boss": "king_bumi_sprite_sheet_1798250065925.jpg",
    "azula_boss": "azula_sprite_sheet_1798250056265.jpg",
    "bending_vfx": "elemental_vfx_spritesheet_1797744373284.jpg",
}


def ensure_raw():
    os.makedirs(RAW_DIR, exist_ok=True)
    for k, fn in SOURCES.items():
        dst = os.path.join(RAW_DIR, f"{k}.jpg")
        if os.path.isfile(dst):
            continue
        src = os.path.join(ARTIFACT_DIR, fn)
        if os.path.isfile(src):
            shutil.copy2(src, dst)
        else:
            raise FileNotFoundError(f"Missing AI sheet: {dst}")


def remove_magenta_bg(img: Image.Image) -> Image.Image:
    """Removes solid #FF00FF magenta background while protecting reds/blues/purples (like Bumi's tunic)."""
    arr = np.array(img.convert("RGBA"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    magenta_score = np.minimum(r, b) - g
    hi = 118.0
    lo = 52.0
    alpha = np.clip((hi - magenta_score) / (hi - lo), 0.0, 1.0)

    # Protect deep purples (King Bumi's tunic), reds (Fire Nation armor), and cyan/blue flames (Azula)
    not_magenta = (b < 105) | (r < 110) | (g > 150) | (r - b > 35) | (b - r > 35)
    alpha = np.where(not_magenta, 1.0, alpha)

    edge_mask = (alpha > 0.01) & (alpha < 0.99)
    if np.any(edge_mask):
        spill = np.maximum(0.0, np.minimum(r, b) - g) * 0.56
        arr[:, :, 0] = np.where(edge_mask, np.maximum(0.0, r - spill * 0.72), r)
        arr[:, :, 2] = np.where(edge_mask, np.maximum(0.0, b - spill * 0.88), b)

    alpha = np.where(alpha < 0.08, 0.0, alpha)
    arr[:, :, 3] = (alpha * 255.0).astype(np.uint8)
    return Image.fromarray(arr.astype(np.uint8), mode="RGBA")


def remove_black_bg_vfx(img: Image.Image) -> Image.Image:
    arr = np.array(img.convert("RGB"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    max_c = np.maximum(np.maximum(r, g), b)
    lum = 0.299 * r + 0.587 * g + 0.114 * b

    a = np.clip((max_c - 10.0) / 145.0, 0.0, 1.0)
    a = np.power(a, 0.78)
    a = np.where((max_c < 14.0) & (lum < 12.0), 0.0, a)

    denom = np.maximum(a, 0.18)
    out = np.zeros((arr.shape[0], arr.shape[1], 4), dtype=np.uint8)
    out[:, :, 0] = np.clip(r / denom, 0, 255).astype(np.uint8)
    out[:, :, 1] = np.clip(g / denom, 0, 255).astype(np.uint8)
    out[:, :, 2] = np.clip(b / denom, 0, 255).astype(np.uint8)
    out[:, :, 3] = (a * 255.0).astype(np.uint8)
    return Image.fromarray(out, mode="RGBA")


def find_runs(mask_1d: np.ndarray, min_gap: int = 8, min_len: int = 24):
    runs = []
    n = len(mask_1d)
    i = 0
    while i < n:
        if not mask_1d[i]:
            i += 1
            continue
        start = i
        last_true = i
        gap = 0
        while i < n:
            if mask_1d[i]:
                last_true = i
                gap = 0
            else:
                gap += 1
                if gap >= min_gap:
                    break
            i += 1
        if (last_true - start + 1) >= min_len:
            runs.append((start, last_true + 1))
    return runs


def segment_grid(rgba: Image.Image, expected_rows: int, expected_cols: int):
    arr = np.array(rgba, dtype=np.uint8)
    alpha = arr[:, :, 3] > 28
    h, w = alpha.shape

    row_has = alpha.sum(axis=1) > 12
    row_runs = find_runs(row_has, min_gap=10, min_len=60)
    if len(row_runs) != expected_rows:
        rh = h / expected_rows
        row_runs = [(int(round(r * rh)), int(round((r + 1) * rh))) for r in range(expected_rows)]

    grid = []
    for (ry0, ry1) in row_runs:
        row_alpha = alpha[ry0:ry1, :]
        col_has = row_alpha.sum(axis=0) > 6
        col_runs = find_runs(col_has, min_gap=10, min_len=45)
        if len(col_runs) != expected_cols:
            col_runs = find_runs(col_has, min_gap=4, min_len=35)
        if len(col_runs) != expected_cols:
            cw = w / expected_cols
            col_runs = [(int(round(c * cw)), int(round((c + 1) * cw))) for c in range(expected_cols)]

        row_imgs = []
        for (cx0, cx1) in col_runs:
            sub = rgba.crop((max(0, cx0 - 4), max(0, ry0 - 4), min(w, cx1 + 4), min(h, ry1 + 4)))
            bbox = sub.getbbox()
            if bbox:
                sub = sub.crop(bbox)
            row_imgs.append(sub)
        grid.append(row_imgs)
    return grid


def estimate_center_x_mass(frame: Image.Image) -> float:
    arr = np.array(frame, dtype=np.uint8)
    h, w, _ = arr.shape
    y0 = int(h * 0.25)
    y1 = int(h * 0.85)
    band = arr[y0:y1, :, 3]
    col_sums = band.sum(axis=0).astype(np.float64)
    total = col_sums.sum()
    if total < 100:
        return w * 0.5
    xs = np.arange(w, dtype=np.float64)
    return float((xs * col_sums).sum() / total)


def place_fixed_scale(
    frame: Image.Image,
    scale: float,
    cell_w: int,
    cell_h: int,
    anchor_y: int,
    offset_y: int = 0,
    center_by_mass: bool = True,
) -> Image.Image:
    fw, fh = frame.size
    if fw == 0 or fh == 0:
        return Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))

    eff_scale = scale
    if fw * eff_scale > cell_w - 4:
        eff_scale = (cell_w - 4) / fw
    if fh * eff_scale > cell_h - 4:
        eff_scale = min(eff_scale, (cell_h - 4) / fh)

    nw = max(1, int(round(fw * eff_scale)))
    nh = max(1, int(round(fh * eff_scale)))
    resized = frame.resize((nw, nh), resample=Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))
    if center_by_mass:
        cx_mass = estimate_center_x_mass(resized)
        px = int(round(cell_w * 0.5 - cx_mass))
    else:
        px = (cell_w - nw) // 2
    px = max(0, min(cell_w - nw, px))
    py = max(0, min(cell_h - nh, anchor_y - nh + offset_y))
    canvas.paste(resized, (px, py), resized)
    return canvas


def place_vfx_centered(frame: Image.Image, cell_w: int, cell_h: int, max_dim: int) -> Image.Image:
    fw, fh = frame.size
    if fw == 0 or fh == 0:
        return Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))
    scale = min(max_dim / fw, max_dim / fh)
    nw = max(1, int(round(fw * scale)))
    nh = max(1, int(round(fh * scale)))
    resized = frame.resize((nw, nh), resample=Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))
    canvas.paste(resized, ((cell_w - nw) // 2, (cell_h - nh) // 2), resized)
    return canvas


def pack_rows(rows, cell_w: int, cell_h: int) -> Image.Image:
    max_cols = max(len(r) for r in rows)
    sheet = Image.new("RGBA", (max_cols * cell_w, len(rows) * cell_h), (0, 0, 0, 0))
    for r_idx, row in enumerate(rows):
        for c_idx, img in enumerate(row):
            sheet.paste(img, (c_idx * cell_w, r_idx * cell_h))
    return sheet


def calibrate_scale_from_neutral(frames, target_body_px: float) -> float:
    heights = sorted(f.size[1] for f in frames if f.size[1] > 0)
    median_h = heights[len(heights) // 2]
    return target_body_px / median_h


def make_portrait_from_sprite(sprite_rgba: Image.Image, bg_top, bg_bot, border_rgb, out_path: str):
    """Creates a sharp 256x256 anime dialogue portrait framed around the upper head/shoulders of an AI sprite."""
    w, h = sprite_rgba.size
    # Crop head & upper torso region
    side = min(w, int(h * 0.62))
    cx = w // 2
    x0 = max(0, cx - side // 2)
    y0 = max(0, int(h * 0.01))
    crop = sprite_rgba.crop((x0, y0, min(w, x0 + side), min(h, y0 + side)))
    crop = crop.resize((256, 256), Image.Resampling.LANCZOS)

    bg = Image.new("RGBA", (256, 256), (0, 0, 0, 255))
    db = ImageDraw.Draw(bg)
    for y in range(256):
        t = y / 255.0
        col = tuple(int(bg_top[i] + (bg_bot[i] - bg_top[i]) * t) for i in range(3)) + (255,)
        db.line([(0, y), (255, y)], fill=col)

    bg = Image.alpha_composite(bg, crop)
    d = ImageDraw.Draw(bg)
    d.rectangle((2, 2, 253, 253), outline=border_rgb + (255,), width=4)
    bg.convert("RGB").save(out_path, format="JPEG", quality=92)


def make_boss_rows_from_2x4(raw_img: Image.Image, cell_w: int, cell_h: int, anchor_y: int, target_h: float):
    g = segment_grid(remove_magenta_bg(raw_img), 2, 4)
    f0, f1, f2, f3 = g[0]
    f4, f5, f6, f7 = g[1]
    sc = calibrate_scale_from_neutral([f0, f6], target_h)

    def p(f, oy=0):
        return place_fixed_scale(f, sc, cell_w, cell_h, anchor_y, offset_y=oy, center_by_mass=True)

    rows = [
        [p(f0)] * 4,                               # 0: idle
        [p(f1), p(f0), p(f1, oy=-4), p(f0)],       # 1: rush
        [p(f0), p(f2), p(f2), p(f0)],              # 2: combo1 (daggers / firewall / boulder lift / blue fire slash)
        [p(f0), p(f3), p(f3), p(f0)],              # 3: combo2 (kick / slash / rock punch / flip kick)
        [p(f0), p(f4), p(f4), p(f0)],              # 4: special (volley / heavy chop / power-up / lightning charge)
        [p(f5), p(f5, oy=-3), p(f5), p(f5, oy=-3)],# 5: enrage / ultimate
        [p(f6)] * 4,                               # 6: hurt
        [p(f6), p(f7), p(f7), p(f7)],              # 7: defeat
    ]
    return rows, f0, sc


def build_all():
    ensure_raw()
    os.makedirs(OUT_SPRITES, exist_ok=True)
    os.makedirs(OUT_VFX, exist_ok=True)
    os.makedirs(OUT_PORTRAITS, exist_ok=True)

    CW, CH, AY = 240, 240, 222
    ZW, ZH, ZAY = 260, 260, 240

    def pa(f, sc, oy=0):
        return place_fixed_scale(f, sc, CW, CH, AY, offset_y=oy, center_by_mass=True)

    # --- ALLIES ---
    a_move = segment_grid(remove_magenta_bg(Image.open(os.path.join(RAW_DIR, "aang_move.jpg"))), 2, 4)
    a_act = segment_grid(remove_magenta_bg(Image.open(os.path.join(RAW_DIR, "aang_action.jpg"))), 2, 4)
    a_bend = segment_grid(remove_magenta_bg(Image.open(os.path.join(RAW_DIR, "aang_bending.jpg"))), 2, 4)

    idle_raw, run_raw = a_move[0], a_move[1]
    jump_raw, combo_raw = a_act[0], a_act[1]
    water_raw, earth_raw, fire_raw, scooter_raw = a_bend[0]
    av1_raw, av2_raw, hurt_raw, vic_raw = a_bend[1]

    scale_move = calibrate_scale_from_neutral(idle_raw, 154.0)
    scale_action = calibrate_scale_from_neutral([combo_raw[0], combo_raw[1], combo_raw[3]], 136.0)
    scale_bend = calibrate_scale_from_neutral([earth_raw, water_raw, hurt_raw], 132.0)

    aang_rows = [
        [pa(f, scale_move) for f in idle_raw],
        [pa(f, scale_move * 0.94) for f in run_raw],
        [pa(jump_raw[0], scale_action), pa(jump_raw[1], scale_action),
         pa(jump_raw[2], scale_action * 0.96, oy=-6), pa(jump_raw[3], scale_action)],
        [pa(f, scale_action) for f in combo_raw],
        [pa(idle_raw[0], scale_move), pa(water_raw, scale_bend),
         pa(water_raw, scale_bend), pa(combo_raw[3], scale_action)],
        [pa(idle_raw[1], scale_move), pa(earth_raw, scale_bend),
         pa(earth_raw, scale_bend), pa(earth_raw, scale_bend)],
        [pa(combo_raw[0], scale_action), pa(fire_raw, scale_bend),
         pa(fire_raw, scale_bend), pa(combo_raw[2], scale_action)],
        [pa(scooter_raw, scale_bend * 1.02, oy=0), pa(scooter_raw, scale_bend * 1.02, oy=-5),
         pa(scooter_raw, scale_bend * 1.02, oy=-2), pa(scooter_raw, scale_bend * 1.02, oy=-6)],
        [pa(av1_raw, scale_bend * 1.06, oy=-14), pa(av2_raw, scale_bend),
         pa(av1_raw, scale_bend * 1.06, oy=-18), pa(av2_raw, scale_bend)],
        [pa(hurt_raw, scale_bend), pa(hurt_raw, scale_bend),
         pa(vic_raw, scale_bend * 1.06), pa(vic_raw, scale_bend * 1.08)],
    ]
    pack_rows(aang_rows, CW, CH).save(os.path.join(OUT_SPRITES, "aang_sheet.png"))
    print("[OK] aang_sheet.png")

    # Katara
    kat = segment_grid(remove_magenta_bg(Image.open(os.path.join(RAW_DIR, "katara.jpg"))), 1, 4)[0]
    scale_kat = calibrate_scale_from_neutral([kat[0], kat[1], kat[3]], 148.0)
    kat_rows = [
        [pa(kat[0], scale_kat), pa(kat[1], scale_kat), pa(kat[2], scale_kat), pa(kat[2], scale_kat)],
        [pa(kat[0], scale_kat), pa(kat[3], scale_kat), pa(kat[3], scale_kat), pa(kat[1], scale_kat)],
    ]
    pack_rows(kat_rows, CW, CH).save(os.path.join(OUT_SPRITES, "katara_assist_sheet.png"))
    print("[OK] katara_assist_sheet.png")

    # Sokka
    sok = segment_grid(remove_magenta_bg(Image.open(os.path.join(RAW_DIR, "sokka.jpg"))), 1, 4)[0]
    scale_sok = calibrate_scale_from_neutral([sok[0], sok[1], sok[2]], 148.0)
    sok_rows = [
        [pa(sok[0], scale_sok), pa(sok[1], scale_sok), pa(sok[2], scale_sok), pa(sok[3], scale_sok)],
    ]
    pack_rows(sok_rows, CW, CH).save(os.path.join(OUT_SPRITES, "sokka_assist_sheet.png"))
    print("[OK] sokka_assist_sheet.png")

    # Toph
    top = segment_grid(remove_magenta_bg(Image.open(os.path.join(RAW_DIR, "toph.jpg"))), 1, 4)[0]
    scale_top = calibrate_scale_from_neutral([top[0], top[3]], 132.0)
    top_rows = [
        [pa(top[0], scale_top), pa(top[1], scale_top), pa(top[2], scale_top), pa(top[3], scale_top)],
    ]
    pack_rows(top_rows, CW, CH).save(os.path.join(OUT_SPRITES, "toph_assist_sheet.png"))
    make_portrait_from_sprite(top[3], (20, 48, 22), (77, 124, 15), (163, 230, 53), os.path.join(OUT_PORTRAITS, "toph_portrait.png"))
    print("[OK] toph_assist_sheet.png + toph_portrait.png")

    # --- ENEMIES ---
    fg = segment_grid(remove_magenta_bg(Image.open(os.path.join(RAW_DIR, "fire_grunt.jpg"))), 2, 4)
    scale_fg = calibrate_scale_from_neutral([fg[0][0], fg[0][1], fg[0][2]], 154.0)
    fg_rows = [
        [pa(fg[0][0], scale_fg)] * 4,
        [pa(fg[0][1], scale_fg), pa(fg[0][2], scale_fg), pa(fg[0][3], scale_fg), pa(fg[0][2], scale_fg)],
        [pa(fg[1][0], scale_fg), pa(fg[1][0], scale_fg), pa(fg[1][1], scale_fg), pa(fg[1][1], scale_fg)],
        [pa(fg[1][2], scale_fg)] * 4,
        [pa(fg[1][2], scale_fg), pa(fg[1][2], scale_fg), pa(fg[1][3], scale_fg), pa(fg[1][3], scale_fg)],
    ]
    pack_rows(fg_rows, CW, CH).save(os.path.join(OUT_SPRITES, "fire_grunt_sheet.png"))

    fb = segment_grid(remove_magenta_bg(Image.open(os.path.join(RAW_DIR, "firebender.jpg"))), 2, 4)
    scale_fb = calibrate_scale_from_neutral([fb[0][0], fb[0][1]], 148.0)
    fb_rows = [
        [pa(fb[0][0], scale_fb)] * 4,
        [pa(fb[0][1], scale_fb), pa(fb[0][0], scale_fb), pa(fb[0][1], scale_fb), pa(fb[0][0], scale_fb)],
        [pa(fb[0][1], scale_fb), pa(fb[0][2], scale_fb), pa(fb[0][3], scale_fb), pa(fb[0][3], scale_fb)],
        [pa(fb[1][0], scale_fb), pa(fb[1][1], scale_fb), pa(fb[1][1], scale_fb), pa(fb[0][0], scale_fb)],
        [pa(fb[1][2], scale_fb), pa(fb[1][2], scale_fb), pa(fb[1][3], scale_fb), pa(fb[1][3], scale_fb)],
    ]
    pack_rows(fb_rows, CW, CH).save(os.path.join(OUT_SPRITES, "firebender_sheet.png"))

    sc = segment_grid(remove_magenta_bg(Image.open(os.path.join(RAW_DIR, "shield_captain.jpg"))), 1, 4)[0]
    scale_sc = calibrate_scale_from_neutral([sc[0], sc[1]], 160.0)
    sc_rows = [
        [pa(sc[0], scale_sc)] * 4,
        [pa(sc[0], scale_sc), pa(sc[1], scale_sc), pa(sc[1], scale_sc), pa(sc[0], scale_sc)],
        [pa(sc[0], scale_sc), pa(sc[2], scale_sc), pa(sc[2], scale_sc), pa(sc[0], scale_sc)],
        [pa(sc[3], scale_sc)] * 4,
        [pa(sc[3], scale_sc), pa(sc[3], scale_sc), pa(sc[3].rotate(72, expand=True), scale_sc), pa(sc[3].rotate(78, expand=True), scale_sc)],
    ]
    pack_rows(sc_rows, CW, CH).save(os.path.join(OUT_SPRITES, "shield_captain_sheet.png"))
    print("[OK] fire_grunt, firebender, shield_captain sheets")

    # --- 4 BOSSES ---
    z_rows, z_idle, _ = make_boss_rows_from_2x4(Image.open(os.path.join(RAW_DIR, "zuko_boss.jpg")), ZW, ZH, ZAY, 164.0)
    pack_rows(z_rows, ZW, ZH).save(os.path.join(OUT_SPRITES, "zuko_boss_sheet.png"))

    zh_rows, zh_idle, _ = make_boss_rows_from_2x4(Image.open(os.path.join(RAW_DIR, "zhao_boss.jpg")), ZW, ZH, ZAY, 172.0)
    pack_rows(zh_rows, ZW, ZH).save(os.path.join(OUT_SPRITES, "zhao_boss_sheet.png"))
    make_portrait_from_sprite(zh_idle, (69, 10, 10), (185, 28, 28), (245, 158, 11), os.path.join(OUT_PORTRAITS, "zhao_portrait.png"))

    bu_rows, bu_idle, _ = make_boss_rows_from_2x4(Image.open(os.path.join(RAW_DIR, "bumi_boss.jpg")), ZW, ZH, ZAY, 168.0)
    pack_rows(bu_rows, ZW, ZH).save(os.path.join(OUT_SPRITES, "bumi_boss_sheet.png"))
    make_portrait_from_sprite(bu_idle, (59, 7, 100), (126, 34, 206), (250, 204, 21), os.path.join(OUT_PORTRAITS, "bumi_portrait.png"))

    az_rows, az_idle, _ = make_boss_rows_from_2x4(Image.open(os.path.join(RAW_DIR, "azula_boss.jpg")), ZW, ZH, ZAY, 160.0)
    pack_rows(az_rows, ZW, ZH).save(os.path.join(OUT_SPRITES, "azula_boss_sheet.png"))
    make_portrait_from_sprite(az_idle, (12, 30, 68), (2, 132, 199), (103, 232, 249), os.path.join(OUT_PORTRAITS, "azula_portrait.png"))
    print("[OK] 4 boss sheets (Zuko, Zhao, Bumi, Azula) + portraits")

    # --- VFX ---
    vg = segment_grid(remove_black_bg_vfx(Image.open(os.path.join(RAW_DIR, "bending_vfx.jpg"))), 2, 4)
    v_air, v_tor, v_wat, v_ice = vg[0]
    v_ear, v_fir, v_fbl, v_hit = vg[1]

    def vfx_row(base_img, pulse_scales=(0.94, 1.0, 1.05, 0.98), rots=(0, 0, 0, 0)):
        out = []
        for sc, rot in zip(pulse_scales, rots):
            im = base_img.rotate(rot, expand=True, resample=Image.Resampling.BICUBIC) if rot != 0 else base_img
            out.append(place_vfx_centered(im, 160, 160, int(146 * sc)))
        return out

    def blue_shift(img: Image.Image) -> Image.Image:
        """Creates electric BLUE flame VFX for Princess Azula!"""
        arr = np.array(img, dtype=np.float32)
        out = arr.copy()
        out[:, :, 0] = np.clip(arr[:, :, 2] * 0.7 + arr[:, :, 1] * 0.25, 0, 255)
        out[:, :, 1] = np.clip(arr[:, :, 1] * 0.92 + arr[:, :, 0] * 0.2, 0, 255)
        out[:, :, 2] = np.clip(arr[:, :, 0] * 0.95 + arr[:, :, 1] * 0.35, 0, 255)
        return Image.fromarray(out.astype(np.uint8), mode="RGBA")

    vfx_rows = [
        vfx_row(v_air),
        vfx_row(v_tor, (0.96, 1.02, 0.98, 1.04)),
        vfx_row(v_wat, (0.94, 1.0, 1.06, 0.98)),
        vfx_row(v_ice, (0.92, 1.0, 1.04, 0.96)),
        vfx_row(v_ear, (0.96, 0.96, 0.96, 0.96), (0, -90, -180, -270)),
        vfx_row(v_fir, (0.95, 1.02, 1.06, 0.98)),
        vfx_row(v_fbl, (0.94, 1.02, 0.96, 1.04)),
        vfx_row(v_fir, (1.02, 1.08, 1.04, 1.06)),
        vfx_row(v_hit, (0.55, 0.85, 1.04, 0.72)),
        vfx_row(v_hit, (0.72, 0.92, 0.84, 0.68)),
        vfx_row(blue_shift(v_fir), (0.98, 1.06, 1.02, 1.08)),  # 10: azula_blue_arc
        vfx_row(blue_shift(v_fbl), (0.95, 1.03, 0.98, 1.06)),  # 11: azula_blue_bolt
    ]
    pack_rows(vfx_rows, 160, 160).save(os.path.join(OUT_VFX, "bending_vfx_sheet.png"))
    print("[OK] bending_vfx_sheet.png (12 rows incl. Azula Blue Fire!)")

    boss_anims = {
        "idle": {"row": 0, "frames": 4, "fps": 7, "loop": True},
        "rush": {"row": 1, "frames": 4, "fps": 10, "loop": True},
        "fire_daggers": {"row": 2, "frames": 4, "fps": 11, "loop": False},
        "blaze_kick": {"row": 3, "frames": 4, "fps": 10, "loop": False},
        "dragon_volley": {"row": 4, "frames": 4, "fps": 9, "loop": False},
        "enrage": {"row": 5, "frames": 4, "fps": 10, "loop": True},
        "hurt": {"row": 6, "frames": 4, "fps": 9, "loop": False},
        "defeat": {"row": 7, "frames": 4, "fps": 7, "loop": False},
    }

    atlas = {
        "gameTitle": "AVATAR: TIẾT KHÍ SƯ CUỐI CÙNG — Full Anime Edition (5 Cảnh)",
        "sprites": {
            "aang": {
                "path": "assets/sprites/aang_sheet.png",
                "frameW": CW, "frameH": CH, "anchorY": AY,
                "animations": {
                    "idle": {"row": 0, "frames": 4, "fps": 6, "loop": True},
                    "run": {"row": 1, "frames": 4, "fps": 11, "loop": True},
                    "jump_glider": {"row": 2, "frames": 4, "fps": 8, "loop": False},
                    "combo_air": {"row": 3, "frames": 4, "fps": 14, "loop": False},
                    "cast_water": {"row": 4, "frames": 4, "fps": 10, "loop": False},
                    "cast_earth": {"row": 5, "frames": 4, "fps": 10, "loop": False},
                    "cast_fire_tornado": {"row": 6, "frames": 4, "fps": 10, "loop": False},
                    "air_scooter": {"row": 7, "frames": 4, "fps": 12, "loop": True},
                    "avatar_state": {"row": 8, "frames": 4, "fps": 8, "loop": True},
                    "hurt_victory": {"row": 9, "frames": 4, "fps": 8, "loop": False},
                },
            },
            "katara": {
                "path": "assets/sprites/katara_assist_sheet.png",
                "frameW": CW, "frameH": CH, "anchorY": AY,
                "animations": {
                    "water_lance": {"row": 0, "frames": 4, "fps": 8, "loop": False},
                    "heal_wave": {"row": 1, "frames": 4, "fps": 7, "loop": True},
                },
            },
            "sokka": {
                "path": "assets/sprites/sokka_assist_sheet.png",
                "frameW": CW, "frameH": CH, "anchorY": AY,
                "animations": {
                    "boomerang": {"row": 0, "frames": 4, "fps": 9, "loop": False},
                },
            },
            "toph": {
                "path": "assets/sprites/toph_assist_sheet.png",
                "frameW": CW, "frameH": CH, "anchorY": AY,
                "animations": {
                    "earth_slam": {"row": 0, "frames": 4, "fps": 9, "loop": False},
                },
            },
            "fire_grunt": {
                "path": "assets/sprites/fire_grunt_sheet.png",
                "frameW": CW, "frameH": CH, "anchorY": AY,
                "animations": {
                    "idle": {"row": 0, "frames": 4, "fps": 6, "loop": True},
                    "run": {"row": 1, "frames": 4, "fps": 9, "loop": True},
                    "attack_spear": {"row": 2, "frames": 4, "fps": 10, "loop": False},
                    "hurt": {"row": 3, "frames": 4, "fps": 9, "loop": False},
                    "defeat": {"row": 4, "frames": 4, "fps": 8, "loop": False},
                },
            },
            "firebender": {
                "path": "assets/sprites/firebender_sheet.png",
                "frameW": CW, "frameH": CH, "anchorY": AY,
                "animations": {
                    "idle": {"row": 0, "frames": 4, "fps": 6, "loop": True},
                    "move": {"row": 1, "frames": 4, "fps": 8, "loop": True},
                    "cast_fireball": {"row": 2, "frames": 4, "fps": 10, "loop": False},
                    "flame_kick": {"row": 3, "frames": 4, "fps": 10, "loop": False},
                    "hurt_defeat": {"row": 4, "frames": 4, "fps": 8, "loop": False},
                },
            },
            "shield_captain": {
                "path": "assets/sprites/shield_captain_sheet.png",
                "frameW": CW, "frameH": CH, "anchorY": AY,
                "animations": {
                    "guard_walk": {"row": 0, "frames": 4, "fps": 6, "loop": True},
                    "shield_bash": {"row": 1, "frames": 4, "fps": 9, "loop": False},
                    "heavy_slash": {"row": 2, "frames": 4, "fps": 9, "loop": False},
                    "guard_break": {"row": 3, "frames": 4, "fps": 8, "loop": False},
                    "defeat": {"row": 4, "frames": 4, "fps": 7, "loop": False},
                },
            },
            "zuko_boss": {"path": "assets/sprites/zuko_boss_sheet.png", "frameW": ZW, "frameH": ZH, "anchorY": ZAY, "animations": boss_anims},
            "zhao_boss": {"path": "assets/sprites/zhao_boss_sheet.png", "frameW": ZW, "frameH": ZH, "anchorY": ZAY, "animations": boss_anims},
            "bumi_boss": {"path": "assets/sprites/bumi_boss_sheet.png", "frameW": ZW, "frameH": ZH, "anchorY": ZAY, "animations": boss_anims},
            "azula_boss": {"path": "assets/sprites/azula_boss_sheet.png", "frameW": ZW, "frameH": ZH, "anchorY": ZAY, "animations": boss_anims},
        },
        "vfx": {
            "path": "assets/vfx/bending_vfx_sheet.png",
            "frameW": 160, "frameH": 160, "frames": 4,
            "rows": {
                "air_slash": 0,
                "air_tornado": 1,
                "water_whip_proj": 2,
                "ice_shards": 3,
                "earth_boulder": 4,
                "fire_arc": 5,
                "enemy_fireball": 6,
                "zuko_twin_wave": 7,
                "hit_burst": 8,
                "spirit_heal_orb": 9,
                "azula_blue_arc": 10,
                "azula_blue_bolt": 11,
            },
        },
        "backgrounds": {
            "vista": "assets/backgrounds/bg_00_anime_vista.png",
            "s1_village": "assets/backgrounds/bg_stage1_village.png",
            "s1_ship": "assets/backgrounds/bg_stage1_ship.png",
            "s2_air_temple": "assets/backgrounds/bg_stage2_air_temple.png",
            "s3_omashu": "assets/backgrounds/bg_stage3_omashu.png",
            "s4_north_pole": "assets/backgrounds/bg_stage4_north_pole.png",
            "tiles": "assets/backgrounds/tiles_and_props_sheet.png",
        },
        "ui": {
            "title_keyart": "assets/ui/title_keyart.png",
            "elements": "assets/ui/elements_sheet.png",
        },
        "portraits": {
            "aang": "assets/portraits/aang_portrait.png",
            "aang_avatar": "assets/portraits/aang_avatar_portrait.png",
            "katara": "assets/portraits/katara_portrait.png",
            "sokka": "assets/portraits/sokka_portrait.png",
            "toph": "assets/portraits/toph_portrait.png",
            "zuko": "assets/portraits/zuko_portrait.png",
            "zhao": "assets/portraits/zhao_portrait.png",
            "bumi": "assets/portraits/bumi_portrait.png",
            "azula": "assets/portraits/azula_portrait.png",
            "iroh": "assets/portraits/iroh_portrait.png",
        },
    }

    with open(os.path.join(ROOT, "assets", "atlas.json"), "w", encoding="utf-8") as f:
        json.dump(atlas, f, ensure_ascii=False, indent=2)

    data_uris = {}
    all_paths = []
    for sp in atlas["sprites"].values():
        all_paths.append(sp["path"])
    all_paths.append(atlas["vfx"]["path"])
    all_paths.extend(atlas["backgrounds"].values())
    all_paths.extend(atlas["ui"].values())
    all_paths.extend(atlas["portraits"].values())

    for rel_path in all_paths:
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
        f.write("// Auto-generated Avatar: The Last Airbender Full AI Studio Mir Edition Bundle\n")
        f.write("window.AVATAR_ATLAS = ")
        json.dump(atlas, f, ensure_ascii=False, indent=2)
        f.write(";\nwindow.AVATAR_DATA_URIS = ")
        json.dump(data_uris, f, ensure_ascii=False)
        f.write(";\n")
    size_mb = os.path.getsize(js_out) / (1024 * 1024)
    print(f"[OK] Rebuilt atlas.json + embedded_assets.js ({size_mb:.2f} MB, {len(data_uris)} assets)")


if __name__ == "__main__":
    build_all()
