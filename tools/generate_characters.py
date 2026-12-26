"""
Generates cel-shaded 2D anime sprite sheets and portraits for:
- Aang (Hero: 10 animations x 8 frames, 144x144)
- Katara Assist (2 animations x 8 frames, 144x144)
- Fire Nation Grunt (5 animations x 6 frames, 144x144)
- Fire Nation Firebender (5 animations x 6 frames, 144x144)
- Fire Nation Heavy Shield Captain (5 animations x 6 frames, 144x144)
- Boss Prince Zuko (8 animations x 8 frames, 160x160)
- Dialogue Anime Portraits (256x256): Aang, Aang Avatar, Katara, Sokka, Zuko, Iroh
"""

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from cel_renderer import (
    CelFrame,
    bezier_quad,
    darken,
    hex_rgba,
    lerp,
    lighten,
    pack_spritesheet,
)

OUT_SPRITES = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sprites")
OUT_PORTRAITS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "portraits")


def polar_pt(origin, length, deg):
    r = math.radians(deg)
    return (origin[0] + math.cos(r) * length, origin[1] + math.sin(r) * length)


def draw_staff(cf: CelFrame, center, angle_deg: float, length: float = 82.0, glider_open: bool = False):
    p0 = polar_pt(center, -length * 0.48, angle_deg)
    p1 = polar_pt(center, length * 0.52, angle_deg)
    if glider_open:
        # Open Airbender Glider red-orange fan wings!
        wing_Col = hex_rgba("#ea580c")
        rib_Col = hex_rgba("#7c2d12")
        perp1 = polar_pt(center, 26.0, angle_deg - 92)
        perp2 = polar_pt(center, 22.0, angle_deg + 92)
        tip_f = polar_pt(center, length * 0.48, angle_deg)
        tip_b = polar_pt(center, -length * 0.44, angle_deg)
        cf.poly_cel([tip_b, perp1, tip_f, center], fill=wing_Col, shadow=darken(wing_Col, 0.78), highlight=hex_rgba("#fdba74"), outline_w=1.3)
        cf.poly_cel([tip_b, perp2, tip_f, center], fill=darken(wing_Col, 0.86), shadow=darken(wing_Col, 0.68), outline_w=1.3)
        for f in (-0.25, 0.0, 0.25):
            mid = polar_pt(center, length * f, angle_deg)
            cf.d.line(cf.pts([mid, perp1]), fill=rib_Col, width=max(1, int(cf.ss * 1.1)))
            cf.d.line(cf.pts([mid, perp2]), fill=rib_Col, width=max(1, int(cf.ss * 1.1)))
    cf.limb_tapered(p0, p1, 2.2, 2.0, hex_rgba("#78350f"), shadow=hex_rgba("#451a03"), outline_w=1.2)
    # Gold end caps
    cf.circle_cel(p0, 2.5, hex_rgba("#d97706"), outline_w=1.0)
    cf.circle_cel(p1, 2.5, hex_rgba("#d97706"), outline_w=1.0)


def render_aang_pose(
    anim: str,
    frame_idx: int,
    total_frames: int = 8,
) -> Image.Image:
    cf = CelFrame(144, 144, ss=3)
    t = frame_idx / total_frames
    phase = t * math.tau
    ground_y = 126.0

    skin = hex_rgba("#f6cfa8")
    tunic = hex_rgba("#facc15")
    cape = hex_rgba("#f97316")
    sash = hex_rgba("#b91c1c")
    pants = hex_rgba("#eab308")
    boots = hex_rgba("#573625")
    wraps = hex_rgba("#d6bc98")
    avatar_mode = anim == "avatar_state"
    arrow_col = hex_rgba("#e0f2fe") if avatar_mode else hex_rgba("#38bdf8")

    # Default pose parameters
    hip_x, hip_y = 70.0, 92.0
    torso_lean = 0.08
    head_tilt = 0.0
    expr = "determined"
    l_thigh, l_shin = 100.0, 95.0
    r_thigh, r_shin = 78.0, 86.0
    l_uarm, l_farm = 120.0, 45.0
    r_uarm, r_farm = 45.0, -15.0
    cape_billow = 14.0 + math.sin(phase) * 4.0
    staff_mode = "back"  # "back", "hand", "glider", "none", "spin"
    staff_angle = -42.0

    if anim == "idle":
        bob = math.sin(phase) * 1.8
        hip_y = 92.0 + bob
        torso_lean = 0.05
        expr = "smile" if frame_idx in (0, 1, 6, 7) else "determined"
        l_thigh, l_shin = 104.0, 88.0
        r_thigh, r_shin = 74.0, 88.0
        l_uarm, l_farm = 115.0, 55.0
        r_uarm, r_farm = 58.0, 5.0
        staff_mode = "hand"
        staff_angle = -68.0 + math.sin(phase) * 3.0

    elif anim == "run":
        bob = abs(math.sin(phase)) * -4.2
        hip_x = 72.0
        hip_y = 91.0 + bob
        torso_lean = 0.36
        head_tilt = 0.08
        cape_billow = 26.0 + math.sin(phase * 2) * 5.0
        swing = math.sin(phase) * 44.0
        l_thigh = 90.0 - swing
        l_shin = l_thigh + 28.0 + max(0.0, -swing * 0.6)
        r_thigh = 90.0 + swing
        r_shin = r_thigh + 28.0 + max(0.0, swing * 0.6)
        l_uarm = 85.0 + swing * 0.9
        l_farm = l_uarm - 52.0
        r_uarm = 85.0 - swing * 0.9
        r_farm = r_uarm - 48.0
        staff_mode = "back"
        staff_angle = 152.0

    elif anim == "jump_glider":
        if frame_idx < 3:
            # Rising jump
            hip_y = 82.0 - frame_idx * 5.0
            torso_lean = 0.14
            l_thigh, l_shin = 118.0, 148.0
            r_thigh, r_shin = 52.0, 112.0
            l_uarm, l_farm = -115.0, -75.0
            r_uarm, r_farm = -48.0, -25.0
            staff_mode = "hand"
            staff_angle = -25.0
        elif frame_idx < 6:
            # Glider open overhead!
            bob = math.sin((frame_idx - 3) * 1.8) * 2.5
            hip_y = 78.0 + bob
            torso_lean = 0.48
            l_thigh, l_shin = 128.0, 145.0
            r_thigh, r_shin = 115.0, 136.0
            l_uarm, l_farm = -110.0, -85.0
            r_uarm, r_farm = -65.0, -45.0
            cape_billow = 30.0
            staff_mode = "glider"
            staff_angle = -8.0
            # Wind stream lines
            cf.ribbon_arc((70, 68), 48, 16, 155, 225, 4.5, hex_rgba("#bae6fd", 160), hex_rgba("#ffffff", 200), layer="bg")
        else:
            # Falling pose
            hip_y = 84.0
            torso_lean = -0.06
            l_thigh, l_shin = 108.0, 128.0
            r_thigh, r_shin = 64.0, 96.0
            l_uarm, l_farm = -135.0, -105.0
            r_uarm, r_farm = -42.0, -20.0
            staff_mode = "back"
            staff_angle = 135.0

    elif anim == "combo_air":
        expr = "shout" if frame_idx in (1, 2, 4, 5, 6) else "determined"
        torso_lean = 0.28
        hip_x = 68.0 + (frame_idx % 3) * 3.0
        hip_y = 92.0
        l_thigh, l_shin = 116.0, 102.0
        r_thigh, r_shin = 56.0, 84.0
        staff_mode = "hand"
        if frame_idx < 3:
            # Hit 1: Horizontal wind sweep
            r_uarm = lerp(-110, 12, frame_idx / 2.0)
            r_farm = r_uarm + 10
            staff_angle = lerp(-125, 14, frame_idx / 2.0)
            if frame_idx >= 1:
                cf.ribbon_arc((82, 78), 44, 34, -65, 58, 12.0, hex_rgba("#7dd3fc", 190), hex_rgba("#f0f9ff", 235), layer="fg")
        elif frame_idx < 6:
            # Hit 2: Spinning upward staff uppercut
            u = (frame_idx - 3) / 2.0
            r_uarm = lerp(65, -75, u)
            r_farm = r_uarm - 15
            staff_angle = lerp(75, -82, u)
            if frame_idx >= 4:
                cf.ribbon_arc((84, 72), 40, 48, -110, 45, 13.0, hex_rgba("#38bdf8", 195), hex_rgba("#ffffff", 240), layer="fg")
        else:
            # Hit 3: Forward double-palm Air Blast!
            torso_lean = 0.42
            l_uarm, l_farm = -10.0, 0.0
            r_uarm, r_farm = 6.0, 0.0
            staff_mode = "back"
            staff_angle = 148.0
            cf.ribbon_arc((98, 76), 28, 36, -68, 68, 16.0, hex_rgba("#38bdf8", 220), hex_rgba("#ffffff", 250), layer="fg")
            cf.ribbon_arc((112, 76), 20, 26, -55, 55, 10.0, hex_rgba("#bae6fd", 190), None, layer="fg")

    elif anim == "cast_water":
        # Fluid Tai-Chi Water Whip motion
        u = frame_idx / 7.0
        hip_y = 93.0
        torso_lean = lerp(-0.18, 0.28, u)
        expr = "shout" if frame_idx >= 4 else "determined"
        l_thigh, l_shin = 112.0, 96.0
        r_thigh, r_shin = 62.0, 88.0
        ang = lerp(155.0, -12.0, u)
        r_uarm, r_farm = ang, ang - 18.0
        l_uarm, l_farm = ang + 35.0, ang + 15.0
        staff_mode = "back"
        staff_angle = 145.0
        # Swirling cerulean water ribbon around Aang's hands!
        a0 = lerp(130, -85, u)
        cf.ribbon_arc((76, 78), 46, 36, a0, a0 + 135, 11.0, hex_rgba("#0284c7", 225), hex_rgba("#bae6fd", 245), layer="fg")

    elif anim == "cast_earth":
        # Hung-Gar Horse Stance + Heavy Stomp & Upward Fist Slam!
        expr = "shout" if frame_idx >= 3 else "determined"
        hip_y = 96.0 if frame_idx >= 2 else 90.0
        torso_lean = 0.12
        l_thigh, l_shin = 126.0, 92.0
        r_thigh = 32.0 if frame_idx == 2 else 52.0
        r_shin = 88.0
        if frame_idx < 3:
            r_uarm, r_farm = -110.0, -85.0
            l_uarm, l_farm = -130.0, -95.0
        else:
            r_uarm, r_farm = -28.0, -55.0
            l_uarm, l_farm = 22.0, -25.0
            # Rising emerald-amber earth chunks!
            rock_h = min(28.0, (frame_idx - 2) * 8.5)
            rx = 108.0
            ry = ground_y
            cf.poly_cel(
                [(rx - 12, ry), (rx - 8, ry - rock_h), (rx + 6, ry - rock_h - 5), (rx + 14, ry)],
                fill=hex_rgba("#78553a"),
                shadow=hex_rgba("#4a3221"),
                highlight=hex_rgba("#a3e635"),
                layer="fg",
            )
        staff_mode = "back"
        staff_angle = 145.0

    elif anim == "cast_fire_tornado":
        # Dynamic spinning roundhouse flame kick / air cyclone
        expr = "shout"
        hip_y = 88.0
        torso_lean = -0.18 if frame_idx in (3, 4, 5) else 0.22
        l_thigh, l_shin = 96.0, 92.0
        if 2 <= frame_idx <= 5:
            r_thigh, r_shin = -18.0, -8.0  # High roundhouse kick!
            cf.ribbon_arc((84, 74), 48, 40, -75, 55, 14.0, hex_rgba("#f97316", 225), hex_rgba("#fef08a", 250), layer="fg")
        else:
            r_thigh, r_shin = 64.0, 88.0
        r_uarm, r_farm = -35.0 + frame_idx * 18.0, -10.0
        l_uarm, l_farm = 135.0, 95.0
        staff_mode = "back"

    elif anim == "air_scooter":
        # Riding swirling cyan Air Scooter ball!
        expr = "smile"
        bob = math.sin(phase) * 2.5
        hip_x, hip_y = 72.0, 74.0 + bob
        torso_lean = 0.22
        l_thigh, l_shin = 135.0, 65.0
        r_thigh, r_shin = 45.0, 120.0
        l_uarm, l_farm = 75.0, 30.0
        r_uarm, r_farm = 45.0, 15.0
        staff_mode = "back"
        # Draw glowing Air Scooter sphere under Aang!
        sc_center = (72.0, 106.0 + bob * 0.5)
        cf.circle_cel(sc_center, 20.0, hex_rgba("#bae6fd", 185), shadow=hex_rgba("#38bdf8", 210), outline_w=1.2, layer="bg")
        rot = frame_idx * 45.0
        cf.ribbon_arc(sc_center, 17, 11, rot, rot + 160, 4.5, hex_rgba("#ffffff", 230), None, layer="fg")
        cf.ribbon_arc(sc_center, 13, 16, rot + 180, rot + 330, 4.0, hex_rgba("#7dd3fc", 215), None, layer="fg")

    elif anim == "avatar_state":
        # Levitating Master of All Four Elements!
        expr = "determined"
        bob = math.sin(phase) * 3.2
        hip_x, hip_y = 72.0, 76.0 + bob
        torso_lean = 0.04
        cape_billow = 28.0 + math.sin(phase * 2) * 6.0
        l_thigh, l_shin = 128.0, 72.0  # Lotus float pose
        r_thigh, r_shin = 56.0, 108.0
        l_uarm, l_farm = 148.0, -135.0
        r_uarm, r_farm = 32.0, -45.0
        staff_mode = "back"
        staff_angle = 135.0
        # 4 Orbiting Elemental Rings!
        ang = frame_idx * 45.0
        cf.ribbon_arc((72, 74 + bob), 54, 22, ang, ang + 140, 7.0, hex_rgba("#38bdf8", 220), hex_rgba("#ffffff", 245), layer="fg")
        cf.ribbon_arc((72, 74 + bob), 46, 48, ang + 90, ang + 210, 6.5, hex_rgba("#f97316", 215), hex_rgba("#fde047", 240), layer="bg")
        cf.ribbon_arc((72, 74 + bob), 50, 36, ang + 180, ang + 300, 6.5, hex_rgba("#0ea5e9", 215), hex_rgba("#e0f2fe", 240), layer="fg")
        cf.ribbon_arc((72, 74 + bob), 38, 52, ang + 270, ang + 380, 6.0, hex_rgba("#84cc16", 205), hex_rgba("#fef08a", 225), layer="bg")

    elif anim == "hurt_victory":
        if frame_idx < 4:
            # Hurt stagger
            expr = "hurt"
            hip_x = 64.0 - frame_idx * 1.5
            hip_y = 94.0
            torso_lean = -0.34
            head_tilt = -0.22
            l_thigh, l_shin = 115.0, 105.0
            r_thigh, r_shin = 65.0, 80.0
            l_uarm, l_farm = -135.0, -95.0
            r_uarm, r_farm = -35.0, -75.0
            staff_mode = "back"
        else:
            # Victory pose!
            expr = "smile"
            hip_x, hip_y = 72.0, 91.0
            torso_lean = 0.02
            l_thigh, l_shin = 108.0, 92.0
            r_thigh, r_shin = 72.0, 88.0
            l_uarm, l_farm = 125.0, 75.0
            r_uarm, r_farm = -62.0, -88.0
            staff_mode = "hand"
            staff_angle = -88.0 + math.sin(phase * 2) * 12.0

    # Compute key joints
    shoulder_x = hip_x + math.sin(torso_lean) * 24.0
    shoulder_y = hip_y - math.cos(torso_lean) * 24.0
    neck_pt = (shoulder_x + math.sin(torso_lean) * 4.0, shoulder_y - 4.0)
    head_pt = (neck_pt[0] + math.sin(torso_lean) * 5.0, neck_pt[1] - 10.5)

    # 1. Back Staff if stowed
    if staff_mode == "back":
        draw_staff(cf, (shoulder_x - 4, shoulder_y + 6), staff_angle, length=78.0)

    # 2. Billowing Saffron Cape (behind body)
    c_p0 = (shoulder_x - 5, shoulder_y - 2)
    c_p1 = (shoulder_x - 18 - cape_billow * 0.55, shoulder_y + 10)
    c_p2 = (shoulder_x - 14 - cape_billow, shoulder_y + 28 + math.sin(phase) * 4.0)
    top_curve = bezier_quad(c_p0, c_p1, c_p2, 8)
    bot_curve = bezier_quad(c_p2, (shoulder_x - 8 - cape_billow * 0.4, shoulder_y + 32), (hip_x - 2, hip_y - 2), 8)
    cf.poly_cel(top_curve + bot_curve[1:], fill=cape, shadow=darken(cape, 0.74), highlight=hex_rgba("#fdba74"), outline_w=1.35)

    # 3. Back Arm (Left)
    l_elbow = polar_pt((shoulder_x - 3, shoulder_y + 2), 13.0, l_uarm)
    l_hand = polar_pt(l_elbow, 12.5, l_farm)
    cf.limb_tapered((shoulder_x - 3, shoulder_y + 2), l_elbow, 4.4, 3.6, darken(tunic, 0.85))
    cf.limb_tapered(l_elbow, l_hand, 3.4, 2.6, darken(wraps, 0.88))
    cf.circle_cel(l_hand, 3.0, darken(skin, 0.9))

    # 4. Back Leg (Left)
    l_knee = polar_pt((hip_x - 3, hip_y), 16.0, l_thigh)
    l_ankle = polar_pt(l_knee, 15.5, l_shin)
    if anim in ("idle", "cast_earth", "cast_water", "combo_air"):
        l_ankle = (l_ankle[0], min(ground_y - 3.0, l_ankle[1]))
    cf.limb_tapered((hip_x - 3, hip_y), l_knee, 6.4, 5.0, darken(pants, 0.82))
    cf.limb_tapered(l_knee, l_ankle, 4.0, 3.0, darken(boots, 0.85))
    cf.poly_cel(
        [(l_ankle[0] - 3, l_ankle[1] - 2), (l_ankle[0] + 7, l_ankle[1] + 1), (l_ankle[0] + 8, l_ankle[1] + 4), (l_ankle[0] - 4, l_ankle[1] + 4)],
        fill=darken(boots, 0.8),
    )

    # 5. Torso & Monk Tunic + Crimson Sash
    torso_poly = [
        (shoulder_x - 8, shoulder_y - 2),
        (shoulder_x + 8, shoulder_y - 1),
        (hip_x + 7, hip_y + 2),
        (hip_x - 7, hip_y + 2),
    ]
    cf.poly_cel(torso_poly, fill=tunic, shadow=darken(tunic, 0.78), outline_w=1.35)
    # Tunic Skirt Flap
    skirt_poly = [
        (hip_x - 8, hip_y),
        (hip_x + 8, hip_y),
        (hip_x + 11, hip_y + 12),
        (hip_x - 10, hip_y + 12),
    ]
    cf.poly_cel(skirt_poly, fill=tunic, shadow=darken(tunic, 0.75), outline_w=1.25)
    # Sash belt
    cf.poly_cel(
        [(hip_x - 8.5, hip_y - 2.5), (hip_x + 8.5, hip_y - 2.5), (hip_x + 8.5, hip_y + 2.5), (hip_x - 8.5, hip_y + 2.5)],
        fill=sash,
        shadow=darken(sash, 0.7),
        outline_w=1.1,
    )
    # Orange Monk Shoulder Cowl
    cowl_poly = [
        (shoulder_x - 10, shoulder_y - 3),
        (shoulder_x + 10, shoulder_y - 3),
        (shoulder_x + 7, shoulder_y + 8),
        (shoulder_x - 8, shoulder_y + 9),
    ]
    cf.poly_cel(cowl_poly, fill=cape, shadow=darken(cape, 0.78), highlight=hex_rgba("#fdba74"), outline_w=1.3)

    # 6. Front Leg (Right)
    r_knee = polar_pt((hip_x + 3, hip_y), 16.0, r_thigh)
    r_ankle = polar_pt(r_knee, 15.5, r_shin)
    if anim in ("idle", "cast_earth", "cast_water", "combo_air"):
        r_ankle = (r_ankle[0], min(ground_y - 3.0, r_ankle[1]))
    cf.limb_tapered((hip_x + 3, hip_y), r_knee, 6.8, 5.2, pants)
    cf.limb_tapered(r_knee, r_ankle, 4.2, 3.1, boots)
    cf.poly_cel(
        [(r_ankle[0] - 3, r_ankle[1] - 2), (r_ankle[0] + 8, r_ankle[1] + 1), (r_ankle[0] + 9, r_ankle[1] + 4), (r_ankle[0] - 4, r_ankle[1] + 4)],
        fill=boots,
    )

    # 7. Anime Head with Airbender Arrow Tattoo!
    cf.anime_head(
        head_pt,
        r=11.5,
        skin=skin,
        facing=1,
        tilt=head_tilt,
        eye_color=hex_rgba("#64748b"),
        expr=expr,
        arrow_tattoo=arrow_col,
        glow_eyes=hex_rgba("#7dd3fc") if avatar_mode else None,
    )

    # 8. Front Arm (Right) + Staff / Glider
    r_elbow = polar_pt((shoulder_x + 4, shoulder_y + 2), 13.0, r_uarm)
    r_hand = polar_pt(r_elbow, 12.5, r_farm)
    cf.limb_tapered((shoulder_x + 4, shoulder_y + 2), r_elbow, 4.6, 3.7, tunic)
    cf.limb_tapered(r_elbow, r_hand, 3.5, 2.7, wraps)
    if staff_mode in ("hand", "glider"):
        draw_staff(cf, r_hand, staff_angle, length=84.0, glider_open=(staff_mode == "glider"))
    cf.circle_cel(r_hand, 3.2, skin)
    # Hand arrow tattoo dot
    cf.circle_cel(r_hand, 1.3, arrow_col, outline_w=0.0)

    glow = (hex_rgba("#38bdf8", 190), 9) if avatar_mode else None
    return cf.finalize(outer_glow=glow)


def render_katara_pose(anim: str, frame_idx: int, total_frames: int = 8) -> Image.Image:
    """Companion Assist: Katara in Southern Water Tribe blue parka weaving a Water Lance / Healing Wave."""
    cf = CelFrame(144, 144, ss=3)
    u = frame_idx / max(1, total_frames - 1)
    phase = (frame_idx / total_frames) * math.tau
    ground_y = 126.0
    skin = hex_rgba("#d99b72")
    parka = hex_rgba("#1d4ed8")
    fur = hex_rgba("#f8fafc")
    skirt = hex_rgba("#1e3a8a")
    boots = hex_rgba("#334155")
    hair = hex_rgba("#3b2316")

    hip_x, hip_y = 66.0, 92.0 + math.sin(phase) * 1.5
    lean = lerp(-0.12, 0.26, u) if anim == "water_lance" else math.sin(phase) * 0.08
    sh_x = hip_x + math.sin(lean) * 23.0
    sh_y = hip_y - math.cos(lean) * 23.0
    head_pt = (sh_x + 2.0, sh_y - 13.5)

    # Flowing brown hair braid behind
    braid_pts = bezier_quad((head_pt[0] - 6, head_pt[1] + 2), (head_pt[0] - 20, head_pt[1] + 18), (head_pt[0] - 16 - math.sin(phase) * 5, head_pt[1] + 34), 8)
    for i in range(len(braid_pts) - 1):
        cf.limb_tapered(braid_pts[i], braid_pts[i + 1], 4.2 - i * 0.25, 3.8 - i * 0.25, hair, outline_w=1.1)

    # Legs & Boots
    cf.limb_tapered((hip_x - 4, hip_y + 8), (hip_x - 8, ground_y - 3), 4.4, 3.3, darken(boots, 0.85))
    cf.limb_tapered((hip_x + 5, hip_y + 8), (hip_x + 11, ground_y - 3), 4.5, 3.4, boots)

    # Blue Water Tribe Parka Coat + White Fur Trim!
    coat = [
        (sh_x - 8, sh_y - 2),
        (sh_x + 8, sh_y - 2),
        (hip_x + 13, hip_y + 18),
        (hip_x - 12, hip_y + 18),
    ]
    cf.poly_cel(coat, fill=parka, shadow=skirt, outline_w=1.35)
    # White fur hem & vertical trim
    cf.poly_cel([(hip_x - 12.5, hip_y + 15), (hip_x + 13.5, hip_y + 15), (hip_x + 13.5, hip_y + 19.5), (hip_x - 12.5, hip_y + 19.5)], fill=fur, shadow=hex_rgba("#cbd5e1"), outline_w=1.1)
    cf.poly_cel([(sh_x - 9, sh_y - 4), (sh_x + 9, sh_y - 4), (sh_x + 8, sh_y + 2), (sh_x - 8, sh_y + 2)], fill=fur, shadow=hex_rgba("#cbd5e1"), outline_w=1.1)

    # Hair crown & Katara's iconic hair loopies
    cf.circle_cel((head_pt[0] - 2, head_pt[1] - 2), 11.8, hair, outline_w=1.3)
    cf.anime_head(head_pt, r=10.8, skin=skin, facing=1, eye_color=hex_rgba("#0284c7"), expr="shout" if frame_idx >= 4 else "smile")
    # Hair loopies!
    cf.d.arc((*cf.pt((head_pt[0] - 1, head_pt[1] - 9)), *cf.pt((head_pt[0] + 6, head_pt[1] + 5))), start=240, end=110, fill=hair, width=max(2, int(cf.ss * 2.2)))

    # Arms weaving Waterbending stream
    ang = lerp(145.0, -5.0, u) if anim == "water_lance" else -35.0 + math.sin(phase) * 25.0
    r_elb = polar_pt((sh_x + 4, sh_y + 2), 12.0, ang)
    r_hnd = polar_pt(r_elb, 11.5, ang - 18.0)
    cf.limb_tapered((sh_x + 4, sh_y + 2), r_elb, 4.4, 3.6, parka)
    cf.limb_tapered(r_elb, r_hnd, 3.6, 2.8, fur)
    cf.circle_cel(r_hnd, 2.9, skin)

    # Waterbending hydro spiral!
    if anim == "water_lance":
        cf.ribbon_arc((78 + u * 24, 78), 46, 30, lerp(140, -70, u), lerp(260, 65, u), 13.5, hex_rgba("#0284c7", 225), hex_rgba("#e0f2fe", 245), layer="fg")
    else:
        cf.ribbon_arc((68, 82), 38, 38, frame_idx * 45, frame_idx * 45 + 200, 9.0, hex_rgba("#38bdf8", 210), hex_rgba("#f0f9ff", 245), layer="fg")

    return cf.finalize(outer_glow=(hex_rgba("#38bdf8", 130), 5))


def render_fire_enemy_pose(
    archetype: str,  # "grunt", "firebender", "shield"
    anim: str,
    frame_idx: int,
    total_frames: int = 6,
) -> Image.Image:
    """Renders Fire Nation enemies facing RIGHT in sprite space (flipped horizontally by engine when facing left)."""
    cf = CelFrame(144, 144, ss=3)
    t = frame_idx / total_frames
    phase = t * math.tau
    u = frame_idx / max(1, total_frames - 1)
    ground_y = 126.0

    armor_red = hex_rgba("#991b1b") if archetype != "shield" else hex_rgba("#7f1d1d")
    armor_dark = hex_rgba("#1f2937")
    gold = hex_rgba("#eab308")
    skin = hex_rgba("#ebd0b7")

    scale = 1.12 if archetype == "shield" else 1.0
    hip_x = 68.0
    hip_y = 90.0 - (4.0 if archetype == "shield" else 0.0)
    lean = 0.08
    l_th, l_sh = 106.0, 90.0
    r_th, r_sh = 72.0, 88.0
    r_ua, r_fa = 45.0, 5.0
    l_ua, l_fa = 110.0, 60.0

    if anim in ("idle", "guard_walk") and anim == "idle":
        hip_y += math.sin(phase) * 1.6
    elif anim in ("run", "move", "guard_walk"):
        sw = math.sin(phase) * (24.0 if archetype == "shield" else 38.0)
        hip_y += abs(math.sin(phase)) * -3.0
        lean = 0.22 if archetype != "shield" else 0.10
        l_th, l_sh = 90.0 - sw, 95.0 - sw * 0.4
        r_th, r_sh = 90.0 + sw, 95.0 + sw * 0.4
        r_ua, r_fa = 55.0 - sw * 0.5, 10.0
    elif anim in ("attack_spear", "cast_fireball", "shield_bash"):
        lean = lerp(-0.15, 0.36, u)
        hip_x = lerp(62.0, 76.0, u)
        r_ua = lerp(120.0, 4.0, u)
        r_fa = lerp(85.0, 0.0, u)
    elif anim in ("flame_kick", "heavy_slash"):
        lean = lerp(-0.2, 0.3, u)
        if archetype == "firebender" and 2 <= frame_idx <= 4:
            r_th, r_sh = -14.0, -6.0
        r_ua = lerp(-115.0, 28.0, u)
        r_fa = r_ua + 12.0
    elif anim in ("hurt", "guard_break"):
        lean = -0.32
        hip_x = 60.0
        r_ua, r_fa = -45.0, -80.0
    elif anim in ("defeat", "hurt_defeat"):
        if frame_idx >= 3:
            # Knocked down flat on snow!
            hip_x, hip_y = 64.0, 117.0
            lean = -1.35
            l_th, l_sh = 15.0, 20.0
            r_th, r_sh = 5.0, 12.0
            r_ua, r_fa = -140.0, -160.0
        else:
            lean = -0.55 * (frame_idx + 1)
            hip_y = 94.0 + frame_idx * 6.0

    sh_x = hip_x + math.sin(lean) * 25.0 * scale
    sh_y = hip_y - math.cos(lean) * 25.0 * scale
    head_pt = (sh_x + math.sin(lean) * 12.0, sh_y - math.cos(lean) * 12.0)

    # Back Leg & Front Leg
    for is_front, (th, sh_a) in enumerate([(l_th, l_sh), (r_th, r_sh)]):
        col = armor_dark if is_front else darken(armor_dark, 0.78)
        bcol = armor_red if is_front else darken(armor_red, 0.78)
        ox = 3.5 if is_front else -3.5
        knee = polar_pt((hip_x + ox, hip_y), 16.0 * scale, th)
        ank = polar_pt(knee, 15.5 * scale, sh_a)
        if anim != "defeat" and anim != "hurt_defeat" and not (archetype == "firebender" and anim == "flame_kick" and is_front and 2 <= frame_idx <= 4):
            ank = (ank[0], min(ground_y - 3.0, ank[1]))
        cf.limb_tapered((hip_x + ox, hip_y), knee, 6.2 * scale, 4.8 * scale, col)
        cf.limb_tapered(knee, ank, 4.6 * scale, 3.4 * scale, bcol)

    # Armored Torso + Layered Tassets + Spiked Pauldrons
    t_w = 9.5 * scale
    cf.poly_cel(
        [(sh_x - t_w, sh_y - 2), (sh_x + t_w, sh_y - 2), (hip_x + t_w * 0.85, hip_y + 3), (hip_x - t_w * 0.85, hip_y + 3)],
        fill=armor_red,
        shadow=darken(armor_red, 0.72),
        highlight=gold,
    )
    # Tasset armor skirt
    cf.poly_cel(
        [(hip_x - t_w, hip_y), (hip_x + t_w, hip_y), (hip_x + t_w * 1.15, hip_y + 13), (hip_x - t_w * 1.1, hip_y + 13)],
        fill=armor_dark,
        shadow=hex_rgba("#0f172a"),
        highlight=gold,
    )
    # Curved Fire Nation Shoulder Pauldrons!
    cf.poly_cel(
        [(sh_x - t_w * 1.35, sh_y - 5), (sh_x + t_w * 1.35, sh_y - 5), (sh_x + t_w * 1.1, sh_y + 5), (sh_x - t_w * 1.1, sh_y + 5)],
        fill=armor_red,
        shadow=darken(armor_red, 0.7),
        highlight=gold,
    )

    # Helmet & Face
    hr = 10.8 * scale
    if archetype == "grunt":
        # Iconic Fire Nation Soldier Skull-Faceplate Helmet!
        cf.circle_cel(head_pt, hr, armor_dark, shadow=hex_rgba("#090d16"))
        # Top helmet crest spike
        cf.poly_cel([(head_pt[0] - 3, head_pt[1] - hr), (head_pt[0] - 1, head_pt[1] - hr - 8), (head_pt[0] + 4, head_pt[1] - hr)], fill=gold)
        # White skull mask
        m_pts = [(head_pt[0] + 1, head_pt[1] - 5), (head_pt[0] + hr * 0.95, head_pt[1] - 3), (head_pt[0] + hr * 0.85, head_pt[1] + 8), (head_pt[0] + 1, head_pt[1] + 9)]
        cf.poly_cel(m_pts, fill=hex_rgba("#f1f5f9"), shadow=hex_rgba("#cbd5e1"), outline_w=1.1)
        # Dark eye slit
        cf.d.polygon(cf.pts([(head_pt[0] + 3, head_pt[1] - 2), (head_pt[0] + 9, head_pt[1] - 1), (head_pt[0] + 7, head_pt[1] + 2)]), fill=hex_rgba("#0f172a"))
    else:
        # Open-face horned Fire Nation War Helmet
        cf.anime_head(head_pt, r=hr * 0.95, skin=skin, facing=1, eye_color=hex_rgba("#d97706"), expr="angry")
        cf.poly_cel(
            [(head_pt[0] - hr, head_pt[1] - 3), (head_pt[0] - 2, head_pt[1] - hr * 1.25), (head_pt[0] + hr, head_pt[1] - 4), (head_pt[0] - hr * 0.8, head_pt[1] + 5)],
            fill=armor_dark,
            highlight=gold,
        )
        # Gold flame emblem on forehead
        cf.poly_cel([(head_pt[0] + 5, head_pt[1] - 5), (head_pt[0] + 8, head_pt[1] - 13), (head_pt[0] + 10, head_pt[1] - 4)], fill=gold)

    # Front Arm & Archetype Weapon / Fire FX
    r_elb = polar_pt((sh_x + 4, sh_y + 2), 13.0 * scale, r_ua)
    r_hnd = polar_pt(r_elb, 12.0 * scale, r_fa)
    cf.limb_tapered((sh_x + 4, sh_y + 2), r_elb, 4.8 * scale, 3.8 * scale, armor_red)
    cf.limb_tapered(r_elb, r_hnd, 3.8 * scale, 3.0 * scale, armor_dark)

    if archetype == "grunt":
        # Long Fire Nation Spear + Crimson Tassel
        sp_ang = 4.0 if (anim == "attack_spear" and frame_idx >= 2) else -32.0
        sp0 = polar_pt(r_hnd, -28.0, sp_ang)
        sp1 = polar_pt(r_hnd, 46.0, sp_ang)
        sp_tip = polar_pt(r_hnd, 58.0, sp_ang)
        cf.limb_tapered(sp0, sp1, 1.9, 1.8, hex_rgba("#374151"))
        cf.circle_cel(sp1, 3.2, hex_rgba("#dc2626"))  # Red tassel
        perp_a = polar_pt(sp1, 3.8, sp_ang + 90)
        perp_b = polar_pt(sp1, 3.8, sp_ang - 90)
        cf.poly_cel([perp_a, sp_tip, perp_b], fill=hex_rgba("#e2e8f0"), shadow=hex_rgba("#94a3b8"))
        if anim == "attack_spear" and frame_idx in (3, 4):
            cf.ribbon_arc((108, 80), 26, 10, -35, 35, 7.0, hex_rgba("#f87171", 190), hex_rgba("#ffffff", 230), layer="fg")

    elif archetype == "firebender":
        if anim == "cast_fireball" and frame_idx >= 2:
            cf.circle_cel((r_hnd[0] + 8, r_hnd[1]), 9.5, hex_rgba("#f97316", 230), shadow=hex_rgba("#dc2626", 240), outline_w=0, layer="fg")
            cf.circle_cel((r_hnd[0] + 8, r_hnd[1]), 5.0, hex_rgba("#fef08a", 250), outline_w=0, layer="fg")
        elif anim == "flame_kick" and 2 <= frame_idx <= 4:
            cf.ribbon_arc((86, 76), 44, 34, -65, 45, 13.0, hex_rgba("#ea580c", 225), hex_rgba("#fef08a", 245), layer="fg")

    elif archetype == "shield":
        # Broad Scimitar + Massive Iron Tower Shield!
        sw_tip = polar_pt(r_hnd, 36.0, r_fa - 28.0)
        cf.limb_tapered(r_hnd, sw_tip, 2.5, 4.2, hex_rgba("#cbd5e1"), shadow=hex_rgba("#64748b"))
        if anim == "heavy_slash" and frame_idx in (3, 4):
            cf.ribbon_arc((92, 76), 44, 42, -80, 55, 13.0, hex_rgba("#ef4444", 210), hex_rgba("#fde047", 240), layer="fg")
        # Tower Shield on front-left arm (pulled aside on guard_break)
        sh_off_x = 18.0 if anim != "guard_break" else -6.0
        sx = hip_x + sh_off_x + (10.0 if anim == "shield_bash" and frame_idx >= 2 else 0.0)
        sy = hip_y - 6.0
        shield_poly = [(sx - 8, sy - 24), (sx + 9, sy - 20), (sx + 10, sy + 22), (sx - 7, sy + 24)]
        cf.poly_cel(shield_poly, fill=hex_rgba("#1e293b"), shadow=hex_rgba("#0f172a"), highlight=gold, outline_w=1.5)
        # Gold Fire Nation flame crest on shield!
        cf.poly_cel([(sx - 2, sy + 8), (sx + 2, sy - 10), (sx + 6, sy + 8)], fill=hex_rgba("#dc2626"), highlight=gold, outline_w=1.0)

    return cf.finalize()


def render_zuko_boss_pose(anim: str, frame_idx: int, total_frames: int = 8) -> Image.Image:
    """Renders Stage 1 Boss: Prince Zuko (160x160 cel-anime frames with scar, phoenix ponytail & twin fire daggers)."""
    cf = CelFrame(160, 160, ss=3)
    t = frame_idx / total_frames
    phase = t * math.tau
    u = frame_idx / max(1, total_frames - 1)
    ground_y = 140.0

    skin = hex_rgba("#f1cfb3")
    crimson = hex_rgba("#991b1b")
    charcoal = hex_rgba("#18181b")
    gold = hex_rgba("#f59e0b")
    hair = hex_rgba("#1c1917")

    hip_x, hip_y = 76.0, 102.0
    lean = 0.10
    expr = "angry"
    l_th, l_sh = 110.0, 92.0
    r_th, r_sh = 68.0, 88.0
    l_ua, l_fa = 125.0, 65.0
    r_ua, r_fa = 42.0, -18.0
    daggers_on = False
    enraged_aura = anim == "enrage"

    if anim == "idle":
        hip_y += math.sin(phase) * 1.8
        daggers_on = True
        # Subtle ember glow on fists
    elif anim == "rush":
        sw = math.sin(phase) * 44.0
        hip_y += abs(math.sin(phase)) * -4.0
        lean = 0.38
        l_th, l_sh = 90.0 - sw, 98.0 - sw * 0.4
        r_th, r_sh = 90.0 + sw, 98.0 + sw * 0.4
        r_ua, r_fa = 135.0, 155.0
        daggers_on = True
    elif anim == "fire_daggers":
        expr = "shout"
        daggers_on = True
        lean = 0.30
        if frame_idx < 4:
            v = frame_idx / 3.0
            r_ua = lerp(-115.0, 22.0, v)
            r_fa = r_ua + 8.0
            if frame_idx >= 1:
                cf.ribbon_arc((92, 86), 48, 38, -80, 55, 15.0, hex_rgba("#ea580c", 230), hex_rgba("#fef08a", 250), layer="fg")
        else:
            v = (frame_idx - 4) / 3.0
            l_ua = lerp(140.0, -15.0, v)
            l_fa = l_ua - 10.0
            r_ua = lerp(45.0, -55.0, v)
            cf.ribbon_arc((96, 82), 52, 42, -55, 85, 16.0, hex_rgba("#dc2626", 235), hex_rgba("#fef9c3", 255), layer="fg")
    elif anim == "blaze_kick":
        # Zuko's iconic breakdance / high spinning axe flame kick!
        expr = "shout"
        hip_y = 94.0
        lean = -0.26 if 2 <= frame_idx <= 5 else 0.18
        if 2 <= frame_idx <= 6:
            r_th = lerp(55.0, -32.0, (frame_idx - 2) / 4.0)
            r_sh = r_th + 8.0
            cf.ribbon_arc((90, 82), 56, 48, -95, 65, 17.0, hex_rgba("#f97316", 235), hex_rgba("#fef08a", 255), layer="fg")
    elif anim == "dragon_volley":
        expr = "shout"
        lean = lerp(-0.14, 0.34, u)
        r_ua, r_fa = lerp(135.0, 0.0, u), lerp(95.0, 0.0, u)
        l_ua, l_fa = lerp(145.0, 12.0, u), lerp(105.0, 8.0, u)
        if frame_idx >= 3:
            cf.circle_cel((122, 84), 14.0, hex_rgba("#ea580c", 235), shadow=hex_rgba("#b91c1c", 240), outline_w=0, layer="fg")
            cf.circle_cel((122, 84), 7.5, hex_rgba("#fef9c3", 255), outline_w=0, layer="fg")
    elif anim == "enrage":
        expr = "shout"
        hip_y = 100.0
        lean = -0.10
        l_ua, l_fa = 135.0, 105.0
        r_ua, r_fa = 45.0, 75.0
        daggers_on = True
        # Towering crimson-gold flame aura pillar!
        pillar_h = 85.0 + math.sin(phase * 2) * 12.0
        cf.poly_cel(
            [(46, ground_y), (58, ground_y - pillar_h), (78, ground_y - pillar_h - 18), (98, ground_y - pillar_h), (110, ground_y)],
            fill=hex_rgba("#ea580c", 160),
            shadow=hex_rgba("#dc2626", 130),
            outline_w=0,
            layer="bg",
        )
    elif anim == "hurt":
        expr = "hurt"
        lean = -0.32
        hip_x = 68.0
        r_ua, r_fa = -48.0, -82.0
    elif anim == "defeat":
        # Dropping to one knee, panting
        expr = "hurt"
        hip_y = lerp(102.0, 115.0, min(1.0, u * 1.5))
        lean = 0.28
        l_th, l_sh = 95.0, 155.0
        r_th, r_sh = 25.0, 92.0
        r_ua, r_fa = 78.0, 68.0

    sh_x = hip_x + math.sin(lean) * 27.0
    sh_y = hip_y - math.cos(lean) * 27.0
    head_pt = (sh_x + math.sin(lean) * 12.0, sh_y - 13.0)

    # Flowing Phoenix Ponytail behind Zuko's shaved crown!
    tail_base = (head_pt[0] - 8, head_pt[1] - 9)
    tail_pts = [
        tail_base,
        (tail_base[0] - 16 - math.sin(phase) * 4, tail_base[1] - 6),
        (tail_base[0] - 26, tail_base[1] + 5 + math.cos(phase) * 4),
        (tail_base[0] - 14, tail_base[1] + 3),
    ]
    cf.poly_cel(tail_pts, fill=hair, shadow=hex_rgba("#09090b"), outline_w=1.2)
    cf.circle_cel(tail_base, 2.4, gold)

    # Back Arm
    l_elb = polar_pt((sh_x - 4, sh_y + 2), 14.0, l_ua)
    l_hnd = polar_pt(l_elb, 13.0, l_fa)
    cf.limb_tapered((sh_x - 4, sh_y + 2), l_elb, 4.8, 3.8, darken(charcoal, 0.85))
    cf.limb_tapered(l_elb, l_hnd, 3.8, 2.9, gold)

    # Legs
    for is_front, (th, sh_a) in enumerate([(l_th, l_sh), (r_th, r_sh)]):
        ox = 4.0 if is_front else -4.0
        knee = polar_pt((hip_x + ox, hip_y), 17.5, th)
        ank = polar_pt(knee, 17.0, sh_a)
        if anim not in ("blaze_kick", "defeat") or not is_front:
            ank = (ank[0], min(ground_y - 3.0, ank[1]))
        cf.limb_tapered((hip_x + ox, hip_y), knee, 6.6, 5.0, charcoal if is_front else darken(charcoal, 0.8))
        cf.limb_tapered(knee, ank, 4.6, 3.4, crimson if is_front else darken(crimson, 0.8))

    # Royal Fire Nation Armor Torso & Crimson-Gold Shoulder Mantles
    cf.poly_cel([(sh_x - 10, sh_y - 2), (sh_x + 10, sh_y - 2), (hip_x + 8.5, hip_y + 3), (hip_x - 8.5, hip_y + 3)], fill=charcoal, shadow=hex_rgba("#09090b"), highlight=gold)
    cf.poly_cel([(hip_x - 10, hip_y), (hip_x + 10, hip_y), (hip_x + 12, hip_y + 15), (hip_x - 11, hip_y + 15)], fill=crimson, shadow=darken(crimson, 0.72), highlight=gold)
    cf.poly_cel([(sh_x - 13, sh_y - 5), (sh_x + 13, sh_y - 5), (sh_x + 10, sh_y + 6), (sh_x - 10, sh_y + 6)], fill=crimson, shadow=darken(crimson, 0.75), highlight=gold)

    # Zuko's Head with Crimson Burn Scar!
    cf.anime_head(head_pt, r=11.4, skin=skin, facing=1, eye_color=hex_rgba("#f59e0b"), expr=expr, scar_left=True)

    # Front Arm + Blazing Twin Fire Dagger!
    r_elb = polar_pt((sh_x + 4, sh_y + 2), 14.0, r_ua)
    r_hnd = polar_pt(r_elb, 13.0, r_fa)
    cf.limb_tapered((sh_x + 4, sh_y + 2), r_elb, 5.0, 4.0, charcoal)
    cf.limb_tapered(r_elb, r_hnd, 4.0, 3.1, gold)
    cf.circle_cel(r_hnd, 3.2, skin)

    if daggers_on:
        for hnd, ang in [(r_hnd, r_fa - 12.0), (l_hnd, l_fa + 12.0)]:
            tip = polar_pt(hnd, 24.0, ang)
            mid1 = polar_pt(hnd, 11.0, ang - 18.0)
            mid2 = polar_pt(hnd, 13.0, ang + 14.0)
            cf.poly_cel([hnd, mid1, tip, mid2], fill=hex_rgba("#f97316", 235), shadow=hex_rgba("#dc2626", 220), highlight=hex_rgba("#fef08a"), outline_w=0, layer="fg")

    glow = (hex_rgba("#f97316", 180), 8) if enraged_aura else None
    return cf.finalize(outer_glow=glow)


def render_portrait(who: str) -> Image.Image:
    """Renders crisp 256x256 cel-shaded anime dialogue portrait."""
    cf = CelFrame(256, 256, ss=2)
    # Rich radial/diagonal themed background badge
    bg_map = {
        "aang": ("#0c4a6e", "#38bdf8"),
        "aang_avatar": ("#083344", "#67e8f9"),
        "katara": ("#1e3a8a", "#60a5fa"),
        "sokka": ("#1e293b", "#38bdf8"),
        "zuko": ("#450a0a", "#f97316"),
        "iroh": ("#422006", "#f59e0b"),
    }
    c_dark, c_acc = bg_map[who]
    cf.poly_cel([(8, 8), (248, 8), (248, 248), (8, 248)], fill=hex_rgba(c_dark), shadow=darken(hex_rgba(c_dark), 0.75), highlight=hex_rgba(c_acc), outline_w=2.5, layer="bg")
    cf.ribbon_arc((128, 138), 96, 96, -45, 215, 16.0, hex_rgba(c_acc, 110), None, layer="bg")

    cx, cy = 124.0, 118.0
    if who in ("aang", "aang_avatar"):
        av = who == "aang_avatar"
        # Monk shoulders & collar
        cf.poly_cel([(52, 248), (82, 172), (172, 172), (206, 248)], fill=hex_rgba("#facc15"), shadow=hex_rgba("#ca8a04"), outline_w=2.0)
        cf.poly_cel([(62, 215), (84, 168), (170, 168), (194, 215)], fill=hex_rgba("#f97316"), shadow=hex_rgba("#c2410c"), highlight=hex_rgba("#fdba74"), outline_w=2.2)
        cf.limb_tapered((124, 148), (124, 176), 16, 18, hex_rgba("#e2b992"))
        cf.anime_head(
            (cx, cy),
            r=52.0,
            skin=hex_rgba("#f6cfa8"),
            facing=1,
            eye_color=hex_rgba("#64748b"),
            expr="determined" if av else "smile",
            arrow_tattoo=hex_rgba("#e0f2fe") if av else hex_rgba("#38bdf8"),
            glow_eyes=hex_rgba("#67e8f9") if av else None,
        )
    elif who == "katara":
        cf.circle_cel((cx - 8, cy - 6), 58.0, hex_rgba("#3b2316"), outline_w=2.0)
        cf.poly_cel([(54, 248), (82, 172), (172, 172), (202, 248)], fill=hex_rgba("#1d4ed8"), shadow=hex_rgba("#1e3a8a"), outline_w=2.0)
        cf.poly_cel([(74, 182), (180, 182), (174, 166), (80, 166)], fill=hex_rgba("#f8fafc"), shadow=hex_rgba("#cbd5e1"), outline_w=1.8)
        cf.limb_tapered((124, 148), (124, 174), 14, 15, hex_rgba("#d99b72"))
        # Mother's blue choker necklace!
        cf.poly_cel([(109, 158), (139, 158), (139, 165), (109, 165)], fill=hex_rgba("#1e3a8a"), outline_w=1.2)
        cf.circle_cel((125, 162), 4.5, hex_rgba("#38bdf8"), outline_w=1.0)
        cf.anime_head((cx, cy), r=49.0, skin=hex_rgba("#d99b72"), facing=1, eye_color=hex_rgba("#0284c7"), expr="smile")
        # Hair bangs & loopies
        cf.poly_cel([(cx - 46, cy - 18), (cx - 12, cy - 55), (cx + 46, cy - 26), (cx + 12, cy - 36)], fill=hex_rgba("#3b2316"), outline_w=1.6)
        cf.d.arc((*cf.pt((cx - 8, cy - 36)), *cf.pt((cx + 22, cy + 32))), start=250, end=115, fill=hex_rgba("#3b2316"), width=int(cf.ss * 7))
    elif who == "sokka":
        cf.poly_cel([(52, 248), (80, 172), (174, 172), (204, 248)], fill=hex_rgba("#1d4ed8"), shadow=hex_rgba("#1e3a8a"), outline_w=2.0)
        cf.poly_cel([(76, 184), (178, 184), (172, 168), (82, 168)], fill=hex_rgba("#f1f5f9"), outline_w=1.8)
        cf.limb_tapered((124, 148), (124, 174), 16, 17, hex_rgba("#d1946c"))
        # Shaved side + Warrior Wolf Tail topknot!
        cf.circle_cel((cx - 18, cy - 52), 18.0, hex_rgba("#291810"), outline_w=1.8)
        cf.circle_cel((cx - 10, cy - 42), 6.0, hex_rgba("#38bdf8"), outline_w=1.2)
        cf.anime_head((cx, cy), r=50.0, skin=hex_rgba("#d99b72"), facing=1, eye_color=hex_rgba("#0369a1"), expr="determined")
        cf.poly_cel([(cx - 44, cy - 15), (cx - 8, cy - 54), (cx + 32, cy - 42), (cx - 24, cy - 28)], fill=hex_rgba("#291810"), outline_w=1.5)
    elif who == "zuko":
        cf.poly_cel([(48, 248), (78, 170), (176, 170), (208, 248)], fill=hex_rgba("#18181b"), shadow=hex_rgba("#09090b"), highlight=hex_rgba("#f59e0b"), outline_w=2.2)
        cf.poly_cel([(58, 206), (82, 166), (172, 166), (196, 206)], fill=hex_rgba("#991b1b"), highlight=hex_rgba("#f59e0b"), outline_w=2.0)
        cf.limb_tapered((124, 148), (124, 174), 16, 18, hex_rgba("#e2bf9f"))
        # Phoenix ponytail
        cf.poly_cel([(cx - 22, cy - 48), (cx - 72, cy - 64), (cx - 82, cy - 18), (cx - 34, cy - 32)], fill=hex_rgba("#1c1917"), outline_w=1.8)
        cf.anime_head((cx, cy), r=51.0, skin=hex_rgba("#f1cfb3"), facing=1, eye_color=hex_rgba("#f59e0b"), expr="angry", scar_left=True)
    elif who == "iroh":
        cf.poly_cel([(44, 248), (74, 168), (180, 168), (212, 248)], fill=hex_rgba("#7f1d1d"), shadow=hex_rgba("#450a0a"), highlight=hex_rgba("#eab308"), outline_w=2.2)
        cf.circle_cel((cx - 10, cy - 4), 56.0, hex_rgba("#9ca3af"), outline_w=1.8)
        cf.anime_head((cx, cy), r=51.0, skin=hex_rgba("#ecc7a6"), facing=1, eye_color=hex_rgba("#d97706"), expr="smile")
        # Iconic grey beard/sideburns!
        cf.poly_cel([(cx - 38, cy + 8), (cx - 12, cy + 48), (cx + 28, cy + 62), (cx + 40, cy + 36), (cx + 12, cy + 42)], fill=hex_rgba("#cbd5e1"), shadow=hex_rgba("#94a3b8"), outline_w=1.6)

    return cf.finalize()


def build_all_characters():
    os.makedirs(OUT_SPRITES, exist_ok=True)
    os.makedirs(OUT_PORTRAITS, exist_ok=True)

    aang_anims = [
        "idle",
        "run",
        "jump_glider",
        "combo_air",
        "cast_water",
        "cast_earth",
        "cast_fire_tornado",
        "air_scooter",
        "avatar_state",
        "hurt_victory",
    ]
    aang_rows = [[render_aang_pose(a, f, 8) for f in range(8)] for a in aang_anims]
    pack_spritesheet(aang_rows, 144, 144).save(os.path.join(OUT_SPRITES, "aang_sheet.png"))
    print("[OK] aang_sheet.png (1152x1440, 80 frames)")

    katara_rows = [[render_katara_pose(a, f, 8) for f in range(8)] for a in ["water_lance", "heal_wave"]]
    pack_spritesheet(katara_rows, 144, 144).save(os.path.join(OUT_SPRITES, "katara_assist_sheet.png"))
    print("[OK] katara_assist_sheet.png (1152x288, 16 frames)")

    grunt_anims = ["idle", "run", "attack_spear", "hurt", "defeat"]
    grunt_rows = [[render_fire_enemy_pose("grunt", a, f, 6) for f in range(6)] for a in grunt_anims]
    pack_spritesheet(grunt_rows, 144, 144).save(os.path.join(OUT_SPRITES, "fire_grunt_sheet.png"))
    print("[OK] fire_grunt_sheet.png (864x720, 30 frames)")

    fb_anims = ["idle", "move", "cast_fireball", "flame_kick", "hurt_defeat"]
    fb_rows = [[render_fire_enemy_pose("firebender", a, f, 6) for f in range(6)] for a in fb_anims]
    pack_spritesheet(fb_rows, 144, 144).save(os.path.join(OUT_SPRITES, "firebender_sheet.png"))
    print("[OK] firebender_sheet.png (864x720, 30 frames)")

    sh_anims = ["guard_walk", "shield_bash", "heavy_slash", "guard_break", "defeat"]
    sh_rows = [[render_fire_enemy_pose("shield", a, f, 6) for f in range(6)] for a in sh_anims]
    pack_spritesheet(sh_rows, 144, 144).save(os.path.join(OUT_SPRITES, "shield_captain_sheet.png"))
    print("[OK] shield_captain_sheet.png (864x720, 30 frames)")

    zuko_anims = ["idle", "rush", "fire_daggers", "blaze_kick", "dragon_volley", "enrage", "hurt", "defeat"]
    zuko_rows = [[render_zuko_boss_pose(a, f, 8) for f in range(8)] for a in zuko_anims]
    pack_spritesheet(zuko_rows, 160, 160).save(os.path.join(OUT_SPRITES, "zuko_boss_sheet.png"))
    print("[OK] zuko_boss_sheet.png (1280x1280, 64 frames)")

    for p in ["aang", "aang_avatar", "katara", "sokka", "zuko", "iroh"]:
        render_portrait(p).save(os.path.join(OUT_PORTRAITS, f"{p}_portrait.png"))
    print("[OK] 6 anime dialogue portraits (256x256)")


if __name__ == "__main__":
    build_all_characters()
