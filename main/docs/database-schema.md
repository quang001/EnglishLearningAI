# Database Schema

## User

- `name`: tên người dùng.
- `email`: email duy nhất.
- `passwordHash`: mật khẩu đã hash.
- `refreshTokens`: danh sách refresh token còn hiệu lực.
- `preferences`: mục tiêu học, ngôn ngữ giao diện, giờ nhắc học.

## Topic

- `name`: tên tiếng Anh.
- `nameVi`: tên tiếng Việt.
- `description`: mô tả.
- `icon`: biểu tượng minh họa.
- `level`: beginner, intermediate, advanced.

## Vocabulary

- `topic`: tham chiếu `Topic`.
- `set`: tham chiếu `VocabularySet`.
- `owner`: user sở hữu từ nếu là từ cá nhân.
- `word`: từ tiếng Anh.
- `ipa`: phiên âm IPA.
- `meaningVi`: nghĩa tiếng Việt.
- `example`: câu ví dụ.
- `partOfSpeech`: loại từ.
- `image`: emoji hoặc URL ảnh.
- `audioUrl`: URL phát âm nếu có.
- `source`: system, user hoặc import.
- `visibility`: system, private hoặc public.

## VocabularySet

- `title`: tên bộ từ.
- `description`: mô tả.
- `owner`: user sở hữu, null nếu là bộ hệ thống.
- `topic`: chủ đề liên quan nếu có.
- `visibility`: system, private hoặc public.
- `source`: oxford-pdf, manual, csv, json hoặc ai.
- `sourceRef`: khóa nguồn để import không bị trùng.
- `wordCount`: số từ trong bộ.
- `tags`: nhãn tìm kiếm.

## ReviewCard

- `user`: tham chiếu `User`.
- `vocabulary`: tham chiếu `Vocabulary`.
- `easeFactor`: độ dễ nhớ.
- `interval`: khoảng cách ôn tập theo ngày.
- `repetitions`: số lần nhớ liên tiếp.
- `dueAt`: ngày cần ôn tiếp.
- `lastRating`: Quên, Khó, Bình thường, Dễ.
- `history`: lịch sử đánh giá.

## MemoryPalace

- `user`: tham chiếu `User`.
- `topic`: tham chiếu `Topic`.
- `imageUrl`: ảnh không gian đã upload.
- `imageUrls`: nhiều ảnh không gian đã upload.
- `detectedObjects`: danh sách vật thể AI nhận diện.
- `labels`: nhãn từ vựng và tọa độ trên ảnh.
- `scene3d`: mô tả phòng 3D gồm kích thước phòng, số ảnh đầu vào, mode dựng và danh sách object với `position`, `scale`, `color`.
