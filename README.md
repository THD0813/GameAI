# Avatar: Tiết Khí Sư Cuối Cùng — 2D Anime Side-Scroller (Chương 1)

Game hành động cuộn cảnh 2D phong cách Anime (**Studio Mir cel-shaded**) lấy cảm hứng từ **Avatar: The Last Airbender — Quyển 1: Thủy (Nam Thủy Tộc)**.

## Cách Chơi Ngay (Không Cần Cài Đặt)
- Mở trực tiếp tệp `index.html` trên trình duyệt bất kỳ (Edge / Chrome / Firefox), **hoặc** nhấp đúp `start_game.bat`.
- Mở `spritesheet_viewer.html` để xem trực quan toàn bộ các **Sprite Sheet nhân vật, kẻ địch, Boss Zuko, hiệu ứng Tứ Đại Nguyên Tố và các lớp bối cảnh Parallax**.

## Điều Khiển & Hệ Thống Chiêu Thức
| Phím | Chức năng |
| --- | --- |
| `A / D` hoặc `← / →` | Di chuyển Trái / Phải |
| `W / Space / ↑` | Nhảy / Nhảy Kép Đạp Khí / **Giữ trên không để mở Ván Diều Lượn (Glider)** |
| `S + Space` | Tụt xuống qua các bậc băng mỏng |
| `J` hoặc `Click Trái` | Liên kích **Trượng Phong Thuật** 3 đòn (đòn 3 phóng lưỡi gió Chém Gió) |
| `1` | **Phong Thuật: Lốc Xoáy Cực Nam** — Cuốn bay, hất tung liên hoàn & Phá Khiên |
| `2` | **Thủy Thuật: Thủy Long Roi & 3 Băng Tiễn** — Xuyên thấu & làm chậm băng giá |
| `3` | **Thổ Thuật: Cột Đá Thổ Quốc & Nham Thạch** — Chấn động, **Phá Khiên Sắt** tức thì |
| `4` | **Hỏa Thuật: Hỏa Long Liệt Trảm** — Vòng cung lửa sát thương lớn & thiêu đốt |
| `L` hoặc `Shift` | **Cầu Khí (Air Scooter)** — Lướt tốc độ cao bất tử (i-frame) & húc văng địch |
| `Q` | **Triệu hồi Katara Hỗ Trợ** — Hồi `+32 HP`, `+25 Khí` & phóng Sóng Thủy Kích |
| `R` | **TRẠNG THÁI AVATAR** (khi đầy 100% Linh Lực) — Thức tỉnh Tứ Đại Nguyên Tố |
| `M` / `H` / `P` | Bật/tắt âm thanh (`M`), Bảng hướng dẫn chiêu thức (`H`), Tạm dừng (`P`) |

## Cấu Trúc Tài Nguyên & Mã Nguồn
- `assets/sprites/` — Bộ Sprite Sheet PNG nền trong suốt:
  - `aang_sheet.png` (1152×1440, 10 hàng × 8 khung hình = 80 frames)
  - `katara_assist_sheet.png` (1152×288, 16 frames)
  - `fire_grunt_sheet.png` (Lính Giáo Hỏa Quốc — 864×720, 30 frames)
  - `firebender_sheet.png` (Hỏa Thuật Sư — 864×720, 30 frames)
  - `shield_captain_sheet.png` (Đội Trưởng Khiên Sắt — 864×720, 30 frames)
  - `zuko_boss_sheet.png` (Boss Hoàng Tử Zuko — 1280×1280, 64 frames)
- `assets/vfx/bending_vfx_sheet.png` — 10 hàng × 8 khung hình chiêu thức Tứ Đại Nguyên Tố & hiệu ứng nổ.
- `assets/backgrounds/` — Các lớp bối cảnh Parallax cực Nam, cực quang, núi băng, làng Nam Thủy Tộc & tileset chiến hạm thiết giáp.
- `assets/portraits/` — Chân dung hội thoại Anime (`aang`, `aang_avatar`, `katara`, `sokka`, `zuko`, `iroh`).
- `src/` — Engine 2D side-scrolling (`audio.js`, `engine_core.js`, `entities.js`, `stage1_world.js`, `ui_and_main.js`).
- `tools/` — Bộ công cụ Python dựng hình Cel-Anime 4x Supersampled (`cel_renderer.py`, `generate_characters.py`, `generate_vfx_and_bg.py`, `pack_atlas.py`).
