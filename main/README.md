# English Learning Platform using Cognitive Learning Methods and AI

Hệ thống học từ vựng tiếng Anh thông minh ứng dụng AI và các phương pháp ghi nhớ khoa học: Active Recall, Spaced Repetition và Memory Palace.

## Mục tiêu

Ứng dụng tập trung vào chất lượng ghi nhớ và khả năng sử dụng từ vựng trong thực tế, thay vì chỉ đếm số lượng từ học mỗi ngày. Người học chọn chủ đề, học bằng flashcard, tự đánh giá mức độ nhớ, nhận lịch ôn tập tự động và dùng AI để cá nhân hóa kế hoạch học.

## Chức năng chính

- Học từ vựng theo chủ đề: gia đình, trường học, động vật, công việc, nhà bếp, phòng ngủ.
- Import dữ liệu từ PDF Oxford theo chủ đề: hiện đã trích được 60 chủ đề và 1.667 mục từ file bạn cung cấp.
- Bộ từ cá nhân kiểu Quizlet: người dùng tạo bộ từ riêng, thêm từ mới, đặt private/public.
- Flashcard Active Recall: người học tự nhớ trước khi bấm xem đáp án.
- Spaced Repetition: tự tính lịch ôn tập theo mức Quên, Khó, Bình thường, Dễ.
- Memory Palace AI 3D: chụp/chọn nhiều ảnh cùng một không gian, AI ước lượng vật thể và gộp thành mô hình phòng 3D để gắn nhãn từ vựng.
- AI cá nhân hóa: phân tích lịch sử học tập, chủ đề yếu và đề xuất kế hoạch học hôm nay.
- Luyện nói AI: chọn chủ đề, avatar nhân vật, giọng đọc và accent.
- Hội thoại AI: chat/speaking practice với phản hồi nhanh.
- Luyện viết: nhập đoạn văn và nhận gợi ý sửa lỗi.
- Cộng đồng, khám phá bộ từ và quản trị nội dung.

## Công nghệ

- Frontend: ReactJS, Vite, Tailwind CSS, lucide-react.
- 3D: Three.js.
- Backend: NodeJS, ExpressJS, MongoDB, Mongoose.
- Cache: Redis, có thể tắt nếu chưa cần.
- AI: Groq API qua chuẩn OpenAI-compatible API, có fallback demo khi chưa cấu hình key.
- Vision: Gemini Vision hoặc Google Vision API.
- Xác thực: JWT + Refresh Token.
- Upload ảnh: Cloudinary hoặc Firebase Storage.
- Hạ tầng local: Docker Desktop chỉ chạy MongoDB/Redis; backend và frontend chạy bằng code local.

## Cấu trúc thư mục

```text
english-learning-platform-ai/
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      seed/
      services/
  frontend/
    src/
      components/
      data/
      pages/
      utils/
  docs/
  docker-compose.yml
```

## Chạy dự án local

1. Cài dependency:

```bash
npm install
```

2. Tạo file môi trường:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Chạy MongoDB bằng Docker Desktop:

```bash
npm run infra:up
```

Redis là cache nâng cao, không bắt buộc. Nếu muốn bật Redis:

```bash
npm run infra:up:cache
```

4. Seed dữ liệu mẫu vào MongoDB:

```bash
npm run seed
```

5. Chạy frontend và backend:

```bash
npm run dev
```

Frontend mặc định ở `http://localhost:5173`, backend ở `http://localhost:5000`.

## Import lại dữ liệu PDF

Importer nằm tại `tools/extract-oxford-pdf.py`. Khi có PDF mới hoặc muốn chạy lại file hiện tại:

```bash
python tools/extract-oxford-pdf.py --pdf "C:\duong-dan\file.pdf" --out backend/src/data/oxford-vietnamese-vocabulary.json --frontend-out frontend/src/data/oxford-vietnamese-vocabulary.json
```

Sau đó chạy:

```bash
npm run seed
```

Seed sẽ tạo `Topic`, `VocabularySet` hệ thống và `Vocabulary` theo `sourceRef`, nên chạy lại không tạo trùng từ.

## Lưu ý về Docker

Project này không chạy backend/frontend trong Docker ở môi trường dev. Docker chỉ dùng để chạy MongoDB và Redis tùy chọn, còn code chạy bằng `npm run dev` hoặc `npm run dev:backend`.

## Ghi chú AI

Điền `GROQ_API_KEY` trong `backend/.env` để bật AI thật cho kế hoạch học, luyện viết, hội thoại và Memory Palace Vision. Memory Palace dùng `GROQ_VISION_MODEL` để nhận diện vật thể từ 1-8 ảnh; nếu ảnh/API không phù hợp, hệ thống vẫn dựng scene 3D đẹp từ bộ từ vựng của chủ đề.

Memory Palace 3D hiện là scene 3D ước lượng từ nhiều ảnh và từ vựng. Nếu cần dựng hình học 3D thật từ ảnh, có thể mở rộng bằng photogrammetry, Gaussian Splatting hoặc NeRF.

## Tài liệu cấu trúc code

Quy ước tổ chức backend/frontend mới được ghi tại docs/PROJECT_STRUCTURE.md. Khi thêm màn hình hoặc chức năng mới, ưu tiên đặt file theo đúng nhóm pp, pages, components, eatures, hooks, services, utils, styles để tránh gom logic vào một nơi.

