# Kiến trúc hệ thống

## Luồng chính

1. Người dùng đăng nhập bằng JWT.
2. Frontend lấy danh sách chủ đề và từ vựng từ backend.
3. Người dùng có thể học từ hệ thống hoặc tạo `VocabularySet` cá nhân giống Quizlet.
4. Người dùng học từ mới bằng flashcard Active Recall.
5. Sau mỗi lần đánh giá, backend cập nhật `ReviewCard` bằng thuật toán Spaced Repetition.
6. Dashboard hiển thị số từ đã học, số từ cần ôn hôm nay, độ chính xác và chủ đề yếu.
7. AI Coach đọc thống kê học tập và đề xuất kế hoạch học.
8. Memory Palace nhận nhiều ảnh phòng, gọi Vision service để nhận diện vật thể, ước lượng tọa độ 3D và trả `scene3d`.
9. Frontend dùng Three.js để hiển thị phòng 3D có nhãn từ vựng, cho phép xoay và zoom.

## Module backend

- `auth`: đăng ký, đăng nhập, refresh token.
- `topics`: chủ đề và từ vựng.
- `sets`: bộ từ hệ thống, bộ từ public và bộ từ cá nhân của user.
- `study`: flashcard, đánh giá mức nhớ, danh sách cần ôn.
- `memory-palace`: upload nhiều ảnh, nhận diện đồ vật, lưu bản đồ ghi nhớ 2D và scene 3D ước lượng.
- `ai`: kế hoạch học cá nhân hóa.

## Module frontend

- `DashboardPage`: tổng quan tiến độ học.
- `StudyPage`: học theo chủ đề.
- `MySetsPage`: tạo bộ từ cá nhân và thêm từ mới.
- `ReviewPage`: ôn tập bằng SRS.
- `MemoryPalacePage`: chọn/chụp nhiều ảnh và hiển thị Memory Palace 3D.
- `AiCoachPage`: đề xuất lịch học cá nhân.

## Mở rộng tiếp theo

- Thêm audio thật từ Text-to-Speech API.
- Thêm upload CSV/Excel/PDF từ giao diện admin hoặc user.
- Lưu ảnh Memory Palace lên Cloudinary/Firebase Storage.
- Dùng Gemini Vision hoặc Google Vision API để nhận diện đồ vật thật.
- Thay scene 3D ước lượng bằng photogrammetry, Gaussian Splatting hoặc NeRF nếu cần mô hình 3D thật.
- Thêm thông báo nhắc học bằng email, push notification hoặc cron job.
- Bổ sung test cho SRS, auth và các route quan trọng.
