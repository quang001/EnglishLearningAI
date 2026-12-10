# Cấu trúc thư mục và quy ước trình bày code

Dự án được tổ chức theo hướng tách rõ từng phần chức năng để dễ đọc, dễ bảo trì và dễ phân công công việc trong nhóm. Logic nghiệp vụ không nên gom vào một file lớn; phần nào dùng lại nhiều nơi thì đưa về `components`, `hooks`, `services` hoặc `utils`.

```txt
english-learning-platform-ai/
├─ backend/                  # API, model, route, middleware, seed, service
├─ frontend/                 # Giao diện React/Vite
├─ docs/                     # Tài liệu kiến trúc, database, cấu trúc dự án
├─ tools/                    # Script hỗ trợ import/extract dữ liệu
├─ docker-compose.yml        # Chạy MongoDB/Redis local khi cần
└─ README.md                 # Hướng dẫn chạy và mô tả dự án
```

## Backend

Backend hiện nằm trong `backend/src`. Cấu trúc này tương đương vai trò với mẫu `backend-v1/backend` bạn đưa, nhưng giữ nguyên đường dẫn hiện tại để không làm gãy script `npm start`, Docker và import nội bộ.

```txt
backend/
├─ src/
│  ├─ server.js              # File khởi chạy server
│  ├─ app.js                 # Cấu hình Express app
│  ├─ config/                # Cấu hình env, MongoDB, Redis
│  ├─ controllers/           # Xử lý request/response cho từng API
│  ├─ middleware/            # Auth, error handler, not found
│  ├─ models/                # Mongoose schema/model
│  ├─ routes/                # Khai báo endpoint API
│  ├─ services/              # Logic dùng chung: AI, SRS, Groq Vision
│  ├─ seed/                  # Dữ liệu mẫu và seed database
│  └─ data/                  # Dữ liệu nguồn import, ví dụ Oxford vocabulary
├─ .env                      # Biến môi trường local, không commit
└─ .env.example              # Mẫu biến môi trường
```

Quy ước backend:

- `routes/` chỉ khai báo endpoint và gọi controller tương ứng.
- `controllers/` xử lý request/response, validate input ở mức API.
- `models/` chỉ chứa schema, index và quan hệ dữ liệu.
- `middleware/` chứa logic dùng chung như xác thực, phân quyền, xử lý lỗi.
- `services/` chứa nghiệp vụ tái sử dụng như AI, spaced repetition, xử lý user demo.
- `seed/` chứa dữ liệu mẫu để MongoDB Compass có đủ bảng và nội dung kiểm thử.

## Frontend

Frontend nằm trong `frontend/src`, chia theo vai trò rõ ràng:

```txt
frontend/
├─ src/
│  ├─ main.jsx               # Điểm khởi chạy React app
│  ├─ app/                   # Component gốc và layout orchestration
│  ├─ assets/images/         # Ảnh/icon import trong code
│  ├─ components/            # Component dùng lại nhiều nơi
│  ├─ features/              # Logic theo nghiệp vụ: auth, settings, i18n
│  ├─ hooks/                 # Custom hooks dùng lại
│  ├─ pages/                 # Các màn hình chính của người dùng
│  ├─ routes/                # Ghi chú route/view id, route map tương lai
│  ├─ services/              # Hàm gọi browser/service ngoài như speech
│  ├─ styles/                # CSS global và Tailwind entry
│  └─ utils/                 # Hàm tiện ích: API client, SRS, text cleanup
├─ public/                   # File public truy cập trực tiếp bằng /...
├─ package.json              # Dependencies và scripts frontend
└─ .env                      # Cấu hình local frontend, không commit
```

Quy ước frontend:

- Mỗi màn hình lớn đặt trong `pages/`, ví dụ `StudyFocusPage.jsx`, `CommunitySocialPage.jsx`.
- Component nhỏ dùng lại đặt trong `components/`, ví dụ `Flashcard`, `VocabularyCard`, `AppSidebar`.
- Logic theo miền đặt trong `features/`, ví dụ `auth`, `settings`, `i18n`.
- API/browser service đặt trong `services/`, ví dụ speech synthesis.
- Hook dùng lại đặt trong `hooks/`, ví dụ `useSpeechRecognition`.
- CSS global đặt trong `styles/index.css`; style riêng của một page có thể đặt cạnh page nếu sau này cần tách thêm.
- Chuỗi giao diện VI/EN đặt tập trung trong `features/i18n/translations.js`; không hardcode text UI trong page/component.

## Nguyên tắc chung

- Không commit `.env`, `node_modules`, logs, uploads runtime.
- File nào thuộc trang nào thì đặt gần trang đó.
- Logic dùng lại nhiều nơi thì tách sang `components`, `hooks`, `utils` hoặc `services`.
- Không để một file quá dài; nếu page có nhiều vùng UI phức tạp, tách component con.
- Với i18n, chỉ dùng `t('key')` cho chữ giao diện. Dữ liệu học tập như từ vựng, nghĩa tiếng Việt, bài viết cộng đồng là content và có thể đến từ database.
