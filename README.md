# Bảo tàng 3D Lịch sử Đảng Cộng sản Việt Nam (14 Kỳ Đại hội)

## Giới thiệu dự án
Museum-3D là một trải nghiệm không gian 3D tương tác (Timeline-based) tái hiện lại 14 kỳ Đại hội Đảng Cộng sản Việt Nam bằng phong cách Indochine (Đông Dương) cổ điển. Với công nghệ WebGL (React Three Fiber), người xem có thể đi dạo không gian bảo tàng dưới góc nhìn thứ nhất, tham quan các tranh ảnh và hiện vật.

## Tech Stack
- **Framework**: ReactJs
- **3D Render**: React Three Fiber (R3F), Three.js, `@react-three/drei`
- **Styling**: Tailwind CSS, CSS Truyền thống
- **State Management**: Zustand
- **Animation**: Framer Motion

## Art Style Tóm Tắt
- **Màu sắc chính**: Vàng vôi di tích (#F4D03F), gỗ sẫm, đỏ thắm (cờ Đảng), gạch bông cổ điển.
- **Ánh sáng**: Ấm áp, đèn rọi mờ (warm & sunset environment).
  
## Lộ trình phòng triển lãm (Timeline-based 4 rooms)
Bảo tàng được chia thành 4 gian phòng chạy dài theo trục thời gian, người xem sẽ đi qua các gian phòng được tối ưu bằng Instances/BatchedMesh nhằm đảm bảo FPS ổn định:

1. Gian 1: Kháng chiến & Thống nhất (1935 - 1976)
2. Gian 2: Thời kỳ Đổi mới & Hội nhập (1982 – 2006)
3. Gian 3: Công nghiệp hóa & Kỷ nguyên vươn mình (2011 – 2026)

## Cấu trúc thư mục cốt lõi
- `src/components/canvas/`: Thành phần 3D Renderer (Rooms, Lights, CongressFrame).
- `src/components/ui/`: Thành phần 2D HTML Overlays (HUD, InfoModal, Loader).
- `src/data/`: Mock JSON Data cho quy trình map nội dung động (congresses.json).
- `src/store/`: Zustand hooks quản lý trạng thái chọn đại hội, di chuyển.
- `public/`: Assets 3D (.glb, .gltf) và textures (gạch bông, map gỗ).
