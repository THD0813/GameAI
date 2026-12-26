"""
Cleanly inpaints (multi-scale harmonic diffusion) the exact Flow 4-point star watermark
regions on all affected 1376x768 backgrounds (at w-128, h-128) and 512x512 portraits (at w-85, h-85),
then rebuilds assets/embedded_assets.js.
"""

import base64
import io
import json
import os
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, gaussian_filter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def harmonic_inpaint_astroid(path: str, cx: int, cy: int, R: int, iters: int = 80):
    img = Image.open(path)
    mode = img.mode
    arr = np.array(img.convert("RGB"), dtype=np.float32)
    h, w, _ = arr.shape
    pad = R + 10
    x0, y0 = max(0, cx - pad), max(0, cy - pad)
    x1, y1 = min(w, cx + pad + 1), min(h, cy + pad + 1)
    patch = arr[y0:y1, x0:x1, :].copy()

    ph, pw, _ = patch.shape
    yy, xx = np.mgrid[y0:y1, x0:x1]
    dx = np.abs(xx - cx) / float(R)
    dy = np.abs(yy - cy) / float(R)
    mask = (np.sqrt(dx) + np.sqrt(dy)) <= 1.0
    # Dilate by 2px to cover any faint halo from earlier un-blending
    mask = binary_dilation(mask, iterations=2)

    # Multi-scale initialization with Gaussian blur from outside pixels
    known = ~mask
    cur = patch.copy()
    # Initialize masked pixels with local weighted average of known boundary
    for sigma in (16.0, 8.0, 4.0):
        num = gaussian_filter(np.where(known[:, :, None], patch, 0.0), sigma=(sigma, sigma, 0))
        den = gaussian_filter(known.astype(np.float32), sigma=sigma)[:, :, None]
        est = num / np.maximum(den, 1e-5)
        cur[mask] = est[mask]

    # Iterative 4-neighbor harmonic relaxation inside mask
    for _ in range(iters):
        avg = 0.25 * (
            np.roll(cur, 1, axis=0)
            + np.roll(cur, -1, axis=0)
            + np.roll(cur, 1, axis=1)
            + np.roll(cur, -1, axis=1)
        )
        cur[mask] = avg[mask]

    # Soft 1.5px feather on the mask boundary
    feather = gaussian_filter(mask.astype(np.float32), sigma=1.2)[:, :, None]
    out_patch = patch * (1.0 - feather) + cur * feather
    arr[y0:y1, x0:x1, :] = np.clip(out_patch, 0, 255)

    if mode == "RGBA":
        rgba = np.array(img.convert("RGBA"))
        rgba[:, :, :3] = arr.astype(np.uint8)
        Image.fromarray(rgba, mode="RGBA").save(path, optimize=True)
    else:
        Image.fromarray(arr.astype(np.uint8), mode="RGB").save(path, optimize=True)
    print(f"[OK] Inpainted {os.path.relpath(path, ROOT)} at ({cx},{cy}) R={R}")


def rebuild_bundle():
    atlas_path = os.path.join(ROOT, "assets", "atlas.json")
    with open(atlas_path, "r", encoding="utf-8") as f:
        atlas = json.load(f)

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
    print(f"[OK] Rebuilt embedded_assets.js ({size_mb:.2f} MB, {len(data_uris)} assets)")


def main():
    bg_targets = [
        "bg_agni_kai_palace.png",
        "bg_airship_fleet.png",
        "bg_coal_rig.png",
        "bg_foggy_swamp.png",
        "bg_hama_fullmoon_forest.png",
        "bg_jet_forest.png",
        "bg_koh_spirit_cave.png",
        "bg_kyoshi_island.png",
        "bg_lake_laogai.png",
        "bg_northern_air_temple.png",
        "bg_painted_lady_river.png",
        "bg_piandao_estate.png",
        "bg_roku_fire_temple.png",
        "bg_s1_3_blue_spirit_fortress.png",
        "bg_s2_2_earth_rumble.png",
        "bg_s2_3_si_wong_library.png",
        "bg_s2_4_crystal_catacombs.png",
        "bg_s2_4_drill_inside.png",
        "bg_s3_1_black_sun.png",
        "bg_s3_2_boiling_rock.png",
        "bg_s3_3_sun_warriors.png",
        "bg_s3_4_wulong_comet.png",
        "bg_s4_2_western_air_temple.png",
        "bg_s4_4_spirit_world_yangchen.png",
        "bg_serpents_pass.png",
        "bg_white_lotus_liberation.png",
    ]
    for fn in bg_targets:
        p = os.path.join(ROOT, "assets", "backgrounds", fn)
        if os.path.isfile(p):
            w, h = Image.open(p).size
            harmonic_inpaint_astroid(p, w - 128, h - 128, R=48, iters=90)

    port_targets = [
        "azula_portrait.png",
        "blue_spirit_portrait.png",
        "bumi_portrait.png",
        "combustion_man_portrait.png",
        "gyatso_portrait.png",
        "guru_pathik_portrait.png",
        "hama_portrait.png",
        "huu_portrait.png",
        "iroh_portrait.png",
        "jet_portrait.png",
        "koh_portrait.png",
        "long_feng_portrait.png",
        "mai_portrait.png",
        "ozai_portrait.png",
        "painted_lady_portrait.png",
        "pakku_portrait.png",
        "piandao_portrait.png",
        "ran_shaw_portrait.png",
        "roku_portrait.png",
        "suki_portrait.png",
        "the_boulder_portrait.png",
        "toph_portrait.png",
        "ty_lee_portrait.png",
        "wan_shi_tong_portrait.png",
        "warden_portrait.png",
        "yangchen_portrait.png",
        "zhao_portrait.png",
    ]
    for fn in port_targets:
        p = os.path.join(ROOT, "assets", "portraits", fn)
        if os.path.isfile(p):
            w, h = Image.open(p).size
            if w >= 500:
                harmonic_inpaint_astroid(p, w - 85, h - 85, R=32, iters=70)

    rebuild_bundle()


if __name__ == "__main__":
    main()
