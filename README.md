# English Learning Platform AI

Nền tảng học tiếng Anh tập trung vào ghi nhớ và thực hành, kết hợp flashcard, ôn tập lặp lại ngắt quãng và các tính năng AI. Dự án gồm ứng dụng học tập, REST API và giao diện quản trị nội dung.

## Tính năng

- Học từ vựng theo chủ đề, tạo bộ từ cá nhân và luyện bằng flashcard.
- Ôn tập theo lịch lặp lại ngắt quãng và theo dõi tiến độ học.
- Dùng AI để tạo kế hoạch học, giải thích từ, ví dụ, flashcard và câu hỏi trắc nghiệm.
- Luyện nói, hội thoại và viết; lưu lại các phiên luyện tập.
- Memory Palace với không gian 3D để hỗ trợ ghi nhớ từ vựng.
- Khám phá nội dung cộng đồng, tương tác và xem bảng xếp hạng.
- Giao diện quản trị để quản lý người dùng, chủ đề, từ vựng và bài đăng.

## Công nghệ

- **Frontend:** React, Vite, Tailwind CSS, Three.js.
- **Backend:** Node.js, Express, MongoDB, Mongoose, Socket.IO.
- **Quản trị:** React/Vite và một dịch vụ Express riêng.
- **Tùy chọn:** Redis cho cache/hàng đợi; các dịch vụ AI, email và lưu trữ ảnh cần thông tin cấu hình riêng.

## Cấu trúc dự án

```text
.
├── admin/
│   ├── backend/       # API quản trị
│   └── frontend/      # Giao diện quản trị
├── main/
│   ├── backend/       # API học tập, seed và kiểm thử
│   ├── frontend/      # Ứng dụng học tập
│   ├── docs/          # Tài liệu thiết kế và cấu trúc
│   └── docker-compose.yml
├── package.json       # npm workspaces và lệnh chạy dự án
└── README.md
```

## Yêu cầu

- Node.js và npm.
- MongoDB chạy cục bộ hoặc Docker Desktop để chạy MongoDB bằng Docker.

## Chạy ứng dụng học tập

Các lệnh sau chạy trong thư mục gốc repository.

1. Cài dependencies:

   ```powershell
   npm install
   ```

2. Tạo file cấu hình local từ mẫu:

   ```powershell
   Copy-Item main\backend\.env.example main\backend\.env
   Copy-Item main\frontend\.env.example main\frontend\.env
   ```

   Nếu file `.env` đã tồn tại, không chạy lại lệnh tương ứng để tránh ghi đè cấu hình của bạn. File `.env` chứa thông tin riêng và không nên commit.

3. Khởi động MongoDB bằng Docker (hoặc tự chạy MongoDB cục bộ):

   ```powershell
   docker compose -f main\docker-compose.yml up -d mongo
   ```

   Cấu hình mẫu dùng `mongodb://localhost:27017/english_learning_ai`. Nếu MongoDB của bạn chạy ở địa chỉ khác, cập nhật `MONGODB_URI` trong `main\backend\.env`.

4. Nạp dữ liệu mẫu:

   ```powershell
   npm run seed
   ```

5. Chạy frontend và backend:

   ```powershell
   npm run dev
   ```

Mặc định:

- Ứng dụng học tập: <http://localhost:5173>
- API: <http://localhost:5000>
- Kiểm tra trạng thái API: <http://localhost:5000/health>
- Tài liệu API: <http://localhost:5000/api-docs>

Redis không bắt buộc trong cấu hình mặc định. Để bật Redis bằng Docker, chạy `docker compose -f main\docker-compose.yml up -d redis`, rồi đặt `REDIS_URL=redis://localhost:6379` trong file `main\backend\.env`.

### Tích hợp dịch vụ bên ngoài

Các tính năng AI, email và lưu trữ ảnh cần thông tin tương ứng trong `main\backend\.env` (ví dụ `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, SMTP hoặc Cloudinary). Chỉ cấu hình các dịch vụ bạn định sử dụng; không chia sẻ hoặc commit API key, mật khẩu hay JWT secret.

## Chạy giao diện quản trị

Khởi động MongoDB như phần trên, sau đó chạy:

```powershell
npm run dev:admin
```

- Giao diện quản trị: <http://localhost:5174>
- API quản trị: <http://localhost:5100>

API quản trị dùng MongoDB cùng database mặc định. Cần có tài khoản được cấp quyền quản trị để đăng nhập.

## Kiểm tra và build

```powershell
npm test --workspace main/backend
npm run build --workspace main/backend
npm run build --workspace main/frontend
npm run build --workspace admin/backend
npm run build --workspace admin/frontend
```

## Tài liệu

- [Kiến trúc hệ thống](main/docs/architecture.md)
- [Cấu trúc dự án](main/docs/PROJECT_STRUCTURE.md)
- [Lược đồ dữ liệu](main/docs/database-schema.md)
- [Hợp đồng dữ liệu giữa backend và giao diện](main/docs/BACKEND_UI_DATA_CONTRACT.md)
