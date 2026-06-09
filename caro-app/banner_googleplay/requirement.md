# Software Requirement Specification (SRS) - Caro Mobile Game

## 1. Giới thiệu (Introduction)
Dự án phát triển ứng dụng game cờ Caro (phiên bản mở rộng hoặc tiêu chuẩn) chạy trên nền tảng di động (iOS & Android) sử dụng **React Native**. Game mang lại trải nghiệm giải trí mượt mà, giao diện hiện đại và hỗ trợ nhiều chế độ chơi khác nhau.

## 2. Phạm vi chức năng (Scope of Features)

### 2.1. Chế độ chơi (Game Modes)
* **Chơi 2 người offline (Pass & Play):** Hai người chơi thay phiên nhau đánh trên cùng một thiết bị.
* **Chơi với Máy (VS Bot):** Người chơi đấu với AI (Hỗ trợ tối thiểu 2 cấp độ: Dễ và Trung bình).
* **Chơi Online (Mở rộng - Chọn cấu hình sau):** Kết nối phòng qua Room ID hoặc ghép trận ngẫu nhiên.

### 2.2. Cơ chế cốt lõi (Core Gameplay)
* **Kích thước bàn cờ:** * Tùy chọn 1: Cấu hình chuẩn 3x3 (Tic-Tac-Toe).
    * Tùy chọn 2: Cấu hình Caro Việt Nam $15 \times 15$ hoặc $20 \times 20$ (Gomoku) có hỗ trợ kéo vuốt (Pan/Zoom) màn hình.
* **Luật phân định thắng thua:**
    * Đạt đủ **5 nước đi liên tiếp** theo hàng ngang, hàng dọc hoặc đường chéo.
    * *Luật chặn 2 đầu (Tùy chọn cấu hình):* Nếu bị chặn cả 2 đầu bởi quân cờ đối phương thì không tính thắng.
* **Thời gian lượt đi (Turn Timer):** Giới hạn thời gian cho mỗi lượt đi (ví dụ: 30 giây). Hết giờ không đánh sẽ tự động xử thua hoặc đổi lượt.

### 2.3. Các tính năng bổ trợ (Supplementary Features)
* **Hoàn tác (Undo):** Chỉ áp dụng khi chơi với Máy hoặc Chơi Offline (Giới hạn số lần hoặc không).
* **Lịch sử & Thống kê:** Lưu lại số trận Thắng - Hòa - Thua.
* **Hiệu ứng & Âm thanh:** * Âm thanh khi đặt quân, khi thắng/thua.
    * Hiệu ứng highlight đường cờ chiến thắng.

---

## 3. Giao diện người dùng (UI/UX Requirements)

### 3.1. Các màn hình chính (Main Screens)
1.  **Màn hình chào (Splash Screen):** Hiển thị logo ứng dụng trong khi tải.
2.  **Màn hình chính (Home/Menu Screen):** * Nút chọn chế độ chơi: Chơi với máy, Chơi 2 người, Cài đặt.
    * Hiển thị điểm số cao hoặc bảng thành tích nhanh.
3.  **Màn hình bàn cờ (Game Screen):**
    * Khu vực hiển thị thông tin 2 Player (Avatar, Tên, Trạng thái lượt đi, Đồng hồ đếm ngược).
    * Lưới bàn cờ (Grid) hiển thị rõ nét quân `X` và `O`.
    * Bộ nút chức năng: Đi lại (Undo), Chơi lại (Restart), Thoát (Home).
4.  **Màn hình Cài đặt (Settings Screen):** Bật/tắt âm thanh, chọn kích thước bàn cờ, chọn độ khó của Bot.

### 3.2. Yêu cầu UX
* **Độ mượt (Performance):** Bàn cờ lớn ($15 \times 15$) không được gây giật lag khi render lại (re-render) các ô cờ.
* **Phản hồi xúc giác (Haptic Feedback):** Rung nhẹ khi người chơi đặt quân thành công.
* **Responsive:** Giao diện co giãn tốt trên cả màn hình máy tính bảng (Tablet) và các tỷ lệ màn hình điện thoại khác nhau (Tai thỏ, Dynamic Island...).

---

## 4. Kiến trúc & Công nghệ (Tech Stack & Architecture)

### 4.1. Công nghệ sử dụng
* **Framework:** React Native (Cấu hình bằng Expo hoặc React Native CLI).
* **Ngôn ngữ:** TypeScript (Khuyến nghị để kiểm soát chặt chẽ kiểu dữ liệu của bàn cờ).
* **Quản lý trạng thái (State Management):** Context API hoặc Redux Toolkit (để quản lý trạng thái trận đấu, cài đặt toàn cục).
* **Giao diện/Animation:** `react-native-reanimated`, `Lucide React Native` (hoặc `react-native-vector-icons`).

### 4.2. Cấu trúc dữ liệu cốt lõi (Data Structure Idea)
* Bàn cờ được biểu diễn dưới dạng mảng 2 chiều:
    $$\text{board} = \begin{bmatrix} 
    \text{null} & \text{'X'} & \text{null} \\
    \text{null} & \text{'O'} & \text{null} \\
    \text{'X'} & \text{null} & \text{null}
    \end{bmatrix}$$
* Thuật toán kiểm tra thắng: Quét theo 4 hướng (Ngang, Dọc, Chéo xuôi, Chéo ngược) từ vị trí nước đi vừa đánh để tối ưu hiệu năng ($O(1)$ thay vì quét lại toàn bộ bàn cờ).

---

## 5. Tiêu chí nghiệm thu (Acceptance Criteria)

| ID | Chức năng | Tiêu chí đạt |
| :--- | :--- | :--- |
| AC-01 | Khởi tạo game | Vào app không giật lag, hiển thị đúng menu lựa chọn. |
| AC-02 | Logic đánh cờ | Người chơi chạm vào ô trống sẽ hiển thị đúng quân cờ (`X`/`O`) theo lượt. Chạm vào ô đã đánh không có tác dụng. |
| AC-03 | Xử lý thắng/thua | Nhận diện ngay lập tức khi có người đạt điều kiện thắng, hiển thị thông báo (Popup) và khóa bàn cờ. |
| AC-04 | Lưu trạng thái | Nếu app bị crash hoặc thoát đột ngột (ở chế độ offline), trận đấu đang chơi phải được khôi phục khi mở lại. |