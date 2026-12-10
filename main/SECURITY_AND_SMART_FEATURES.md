# Danh sách chức năng bảo mật, an toàn thao tác và thông minh

Tài liệu này tổng hợp các chức năng phụ trợ trong dự án `IESC-PROJECT` giúp hệ thống an toàn hơn, giảm spam, giảm thao tác nhầm và tăng tính tự động. Phạm vi rà soát gồm backend `backend-v1/backend` và frontend admin `frontend/Admin Dashboard`.

## 1. Nhóm xác thực và bảo vệ tài khoản

### 1.1. Đăng nhập bằng JWT

- Mục tiêu: chỉ người dùng đã đăng nhập mới gọi được API nội bộ.
- Công nghệ: `jsonwebtoken`, Express middleware, React/Redux auth state.
- File chính:
  - `backend-v1/backend/middlewares/authMiddleware.js`
  - `backend-v1/backend/controllers/AccountControllers.js`
  - `frontend/Admin Dashboard/src/services/api.js`
  - `frontend/Admin Dashboard/src/features/auth/authSlice.js`
- Cách tạo:
  1. Khi login đúng, backend dùng `jwt.sign()` tạo access token chứa `id`, `role`, `banId`, `sessionId`, `deviceId`.
  2. Frontend lưu token vào `localStorage`.
  3. Axios interceptor tự gắn `Authorization: Bearer <token>` vào mỗi request.
  4. Middleware `verifyToken` xác minh token trước khi cho vào controller.
- Trạng thái: đang hoạt động.

### 1.2. Mã hóa mật khẩu bằng bcrypt

- Mục tiêu: không lưu mật khẩu thô trong MongoDB.
- Công nghệ: `bcryptjs`.
- File chính:
  - `backend-v1/backend/controllers/AccountControllers.js`
  - `backend-v1/backend/controllers/CTVControllers.js`
- Cách tạo:
  1. Khi tạo/cập nhật mật khẩu, dùng `bcrypt.hash(password, 10)`.
  2. Khi đăng nhập, dùng `bcrypt.compare(password, account.password)`.
  3. Khi trả dữ liệu account, xóa trường `password` trước khi response.
- Trạng thái: đang hoạt động.

### 1.3. Giới hạn đăng nhập quá nhanh

- Mục tiêu: tránh spam login/brute-force theo cặp IP + username/email.
- Công nghệ: `express-rate-limit`.
- File chính:
  - `backend-v1/backend/middlewares/rateLimiters.js`
  - `backend-v1/backend/routes/AccountRoutes.js`
- Cách tạo:
  1. Tạo middleware `authLimiter`.
  2. Đặt `windowMs = 10 phút`, `max = 30 request`.
  3. Dùng key là `clientIp + username/email`.
  4. Gắn vào route `POST /api/account/login`.
  5. Khi vượt ngưỡng, trả `429` kèm thời gian mở khóa.
- Trạng thái: đang hoạt động.

### 1.4. Khóa tạm tài khoản khi nhập sai nhiều lần

- Mục tiêu: bảo vệ tài khoản khỏi dò mật khẩu.
- Công nghệ: MongoDB/Mongoose, controller logic, `node-cron`.
- File chính:
  - `backend-v1/backend/models/Account.js`
  - `backend-v1/backend/controllers/AccountControllers.js`
  - `backend-v1/backend/jobs/accountUnlockCron.js`
- Cách tạo:
  1. Thêm các field `failedLoginAttempts`, `loginLockLevel`, `loginLockUntil`.
  2. Mỗi lần sai mật khẩu tăng `failedLoginAttempts`.
  3. Sau 5 lần sai, khóa tạm tài khoản.
  4. Thời gian khóa tăng dần theo cấp: 5 phút, 10 phút, 20 phút...
  5. Cron job chạy mỗi phút để mở khóa các tài khoản đã hết hạn khóa.
- Trạng thái: đang hoạt động.

### 1.5. Một tài khoản chỉ có một phiên đăng nhập đang hoạt động

- Mục tiêu: tránh chia sẻ tài khoản, giảm rủi ro bị chiếm phiên.
- Công nghệ: JWT session claim, MongoDB `activeSession`, UUID.
- File chính:
  - `backend-v1/backend/models/Account.js`
  - `backend-v1/backend/controllers/AccountControllers.js`
  - `backend-v1/backend/middlewares/authMiddleware.js`
  - `frontend/Admin Dashboard/src/services/api.js`
- Cách tạo:
  1. Khi login thành công, backend tạo `activeSession.sessionId`.
  2. Token chứa `sessionId` và `deviceId`.
  3. Mỗi request, middleware kiểm tra token có khớp session đang lưu trong DB không.
  4. Nếu tài khoản đang có phiên còn hạn ở thiết bị khác, login mới bị trả `409`.
  5. Logout sẽ xóa `activeSession`.
- Trạng thái: đang hoạt động.

### 1.6. Khóa/mở đăng nhập thủ công cho tài khoản

- Mục tiêu: admin hoặc vai trò có quyền có thể khóa quyền login khi có nghi ngờ.
- Công nghệ: MongoDB field `loginAccessLocked`, route control, mã bí mật 4 số.
- File chính:
  - `backend-v1/backend/models/Account.js`
  - `backend-v1/backend/controllers/AccountControllers.js`
  - `backend-v1/backend/routes/AccountRoutes.js`
- Cách tạo:
  1. Thêm field `loginAccessLocked`.
  2. Tạo endpoint `/:id/lock-login` và `/:id/open-login`.
  3. Khi khóa login, xóa `activeSession` và đặt `loginAccessLocked = true`.
  4. Với tài khoản quyền cao, yêu cầu nhập `sessionControlCode` 4 số.
- Trạng thái: đang hoạt động.

### 1.7. Theo dõi trạng thái online bằng heartbeat

- Mục tiêu: biết tài khoản còn hoạt động không, tránh hiểu nhầm phiên đăng nhập.
- Công nghệ: React effect, Axios, MongoDB `activeSession.lastSeenAt`.
- File chính:
  - `backend-v1/backend/utils/accountPresence.js`
  - `backend-v1/backend/controllers/AccountControllers.js`
  - `frontend/Admin Dashboard/src/components/auth/AuthInitializer.jsx`
- Cách tạo:
  1. Frontend gửi heartbeat mỗi 45 giây khi tab đang visible và có mạng.
  2. Backend cập nhật `lastSeenAt`.
  3. Nếu `lastSeenAt` trong 2 phút gần nhất thì tính là online.
- Trạng thái: đang hoạt động.

## 2. Nhóm phân quyền và chống thao tác vượt quyền

### 2.1. Middleware phân quyền backend

- Mục tiêu: chặn API nếu user không có role phù hợp.
- Công nghệ: Express middleware.
- File chính:
  - `backend-v1/backend/middlewares/permissionMiddleware.js`
  - `backend-v1/backend/utils/permission.js`
  - Các route như `TaskRoutes.js`, `NotificationRoutes.js`.
- Cách tạo:
  1. Tạo helper `hasPermission`.
  2. Role `admin` có toàn quyền.
  3. Các role khác chỉ qua được nếu nằm trong `allowedRoles`.
  4. Gắn `verifyToken` trước, `permissionMiddleware(...)` sau.
- Trạng thái: đang hoạt động.

### 2.2. Guard route và action ở frontend

- Mục tiêu: người dùng không thấy/không bấm được chức năng không thuộc quyền.
- Công nghệ: React Router, Redux, helper permission.
- File chính:
  - `frontend/Admin Dashboard/src/components/auth/ProtectedRoute.jsx`
  - `frontend/Admin Dashboard/src/components/auth/PermissionGuard.jsx`
  - `frontend/Admin Dashboard/src/utils/permission.js`
- Cách tạo:
  1. `ProtectedRoute` chặn user chưa đăng nhập.
  2. `PermissionGuard` kiểm tra role, path và action.
  3. Nếu không đủ quyền, redirect về trang mặc định theo role.
  4. Component dùng `hasActionPermission`, `canEditTask`, `canDeleteTask` để disable/ẩn nút.
- Trạng thái: đang hoạt động.

### 2.3. Phân quyền chi tiết theo task

- Mục tiêu: CTV chỉ thấy/cập nhật nhiệm vụ được giao; trưởng/phó ban chỉ thao tác trong phạm vi ban hoặc nhiệm vụ mình tạo.
- Công nghệ: controller-level authorization, MongoDB query filter.
- File chính:
  - `backend-v1/backend/controllers/TaskManagement_Controllers/TaskControllers.js`
  - `backend-v1/backend/controllers/TaskManagement_Controllers/TaskAssignmentControllers.js`
  - `backend-v1/backend/controllers/TaskManagement_Controllers/TaskSubmissionControllers.js`
  - `frontend/Admin Dashboard/src/utils/permission.js`
- Cách tạo:
  1. Backend tạo query theo `req.user.role`, `req.user.banId`, `createdBy`, assignment.
  2. Trước update/delete, kiểm tra owner/ban/role.
  3. Frontend đồng bộ logic để ẩn nút thao tác.
- Trạng thái: đang hoạt động.

### 2.4. Phân quyền theo nhóm dự án

- Mục tiêu: thành viên nhóm dự án có quyền khác nhau như trưởng nhóm, phó nhóm, thành viên.
- Công nghệ: custom role/action matrix.
- File chính:
  - `backend-v1/backend/controllers/ProjectManagement_Controllers/ProjectGroupControllers.js`
  - `frontend/Admin Dashboard/src/utils/projectGroupPermission.js`
- Cách tạo:
  1. Định nghĩa role nhóm: `truongNhom`, `phoNhom`, `thanhVien`.
  2. Định nghĩa action: xem, sửa, xóa, quản lý thành viên, phân chức danh, nhận dự án, nộp kết quả.
  3. Backend kiểm tra action trước khi xử lý.
  4. Frontend lấy permission để hiện/ẩn nút.
- Trạng thái: đang hoạt động.

## 3. Nhóm chống spam, quá tải và request bất thường

### 3.1. Hàng đợi request cho API

- Mục tiêu: tránh backend bị quá tải khi quá nhiều request đồng thời.
- Công nghệ: Express middleware, in-memory queue.
- File chính:
  - `backend-v1/backend/middlewares/requestQueueMiddleware.js`
  - `backend-v1/backend/server.js`
- Cách tạo:
  1. Đặt số request xử lý đồng thời mặc định `50`.
  2. Nếu vượt quá, đưa request vào hàng đợi tối đa `500`.
  3. Nếu queue đầy hoặc chờ quá `30 giây`, trả `503`.
  4. Cho phép cấu hình bằng env: `REQUEST_QUEUE_CONCURRENCY`, `REQUEST_QUEUE_MAX_SIZE`, `REQUEST_QUEUE_TIMEOUT_MS`.
- Trạng thái: đang hoạt động.

### 3.2. Chống bấm đăng nhập liên tục ở frontend

- Mục tiêu: giảm double submit và spam thao tác từ giao diện.
- Công nghệ: React state, disabled button, countdown.
- File chính:
  - `frontend/Admin Dashboard/src/pages/Login.jsx`
- Cách tạo:
  1. Sau khi submit, đặt cooldown 2 giây.
  2. Disable nút khi đang loading, đang cooldown hoặc tài khoản đang bị khóa tạm.
  3. Hiện số lần thử còn lại và thời gian mở khóa.
- Trạng thái: đang hoạt động.

### 3.3. Detector request nghi ngờ

- Mục tiêu: phát hiện NoSQL injection, XSS, path traversal, command injection, SQL-like payload, user-agent đáng ngờ, tần suất request bất thường.
- Công nghệ: rule-based detection, baseline từ log, JSONL suspicious log.
- File chính:
  - `backend-v1/backend/src/middlewares/securityLogMiddleware.js`
  - `backend-v1/backend/src/utils/suspiciousDetector.js`
  - `backend-v1/backend/src/utils/logBaselineLoader.js`
  - `backend-v1/backend/src/utils/logWriter.js`
  - `backend-v1/backend/docs/security-log-module.md`
- Cách tạo:
  1. Bật env `SECURITY_REQUEST_LOGS_ENABLED=true`.
  2. Middleware đọc 2 file log backend gần nhất để tạo baseline endpoint bình thường.
  3. Sau khi response xong, detector tính `riskScore`.
  4. Nếu `riskScore >= SECURITY_LOG_MIN_RISK_SCORE` hoặc mặc định `40`, ghi vào `logs/suspicious/suspicious-YYYY-MM-DD.log`.
  5. Payload nhạy cảm như password, token, cookie được che trước khi ghi log.
- Trạng thái: có code và sẽ hoạt động khi bật env.
- Ghi chú: đây là rule-based/baseline, chưa phải AI/ML.

### 3.4. Trang cảnh báo bảo mật cho admin

- Mục tiêu: admin xem request nghi ngờ và xử lý nhanh.
- Công nghệ: API đọc JSONL log, Redux Toolkit, React notification page.
- File chính:
  - `backend-v1/backend/src/controllers/SecurityAlertControllers.js`
  - `backend-v1/backend/routes/NotificationRoutes.js`
  - `frontend/Admin Dashboard/src/features/notification/notificationSlice.js`
  - `frontend/Admin Dashboard/src/pages/SideBarPage/NontificationPage.jsx`
- Cách tạo:
  1. Backend tạo API `/api/notification/security-alerts`.
  2. Admin gọi API để đọc suspicious logs.
  3. Frontend biến mỗi alert thành notification hệ thống.
  4. Trong detail alert có nút chặn IP hoặc khóa tài khoản.
- Trạng thái: đang hoạt động nếu suspicious log được bật và có dữ liệu.

### 3.5. Chặn IP thủ công từ cảnh báo bảo mật

- Mục tiêu: chặn request mới từ IP đã bị admin đánh dấu nguy hiểm.
- Công nghệ: file JSON blocklist, Express middleware.
- File chính:
  - `backend-v1/backend/src/utils/logWriter.js`
  - `backend-v1/backend/src/middlewares/ipBlocklistMiddleware.js`
  - `backend-v1/backend/src/controllers/SecurityAlertControllers.js`
- Cách tạo:
  1. Admin bấm chặn IP từ alert.
  2. Backend ghi IP vào `logs/suspicious/blocked-ips.json`.
  3. Middleware `ipBlocklistMiddleware` kiểm tra mọi request `/api`.
  4. Nếu IP bị chặn, trả `403` và ghi thêm suspicious log.
- Trạng thái: đang hoạt động.

### 3.6. Chặn IP tạm thời khi public API bị spam

- Mục tiêu: khóa tạm IP nếu public API bị view/read quá nhanh.
- Công nghệ: in-memory window, MongoDB `BlockedIP`, middleware guard.
- File chính:
  - `backend-v1/backend/src/middlewares/publicAccessGuardMiddleware.js`
  - `backend-v1/backend/services/blockedIpService.js`
  - `backend-v1/backend/models/BlockedIP.js`
- Cách tạo:
  1. Tạo middleware phân bucket: `view`, `read`, `interaction`.
  2. Đặt ngưỡng mặc định: view 30/phút, read 120/phút, interaction 60/phút.
  3. Nếu vượt ngưỡng, ghi `BlockedIP` vào MongoDB và trả `429`.
  4. Cấu hình bằng env: `PUBLIC_SECURITY_TEMP_LOCK_MS`, `PUBLIC_SECURITY_WINDOW_MS`, `PUBLIC_SECURITY_VIEW_MAX`, `PUBLIC_SECURITY_READ_MAX`, `PUBLIC_SECURITY_INTERACTION_MAX`.
  5. Gắn middleware vào `server.js` trước public routes.
- Trạng thái: đã có code nhưng hiện chưa thấy được gắn vào `server.js`. Cần import và `app.use(publicAccessGuardMiddleware)` để chạy thật.

### 3.7. Placeholder limiter cho post/public/autosave

- Mục tiêu dự kiến: giới hạn tạo bài, autosave và đọc public.
- Công nghệ dự kiến: `express-rate-limit` hoặc Redis-backed rate limiter.
- File chính:
  - `backend-v1/backend/middlewares/rateLimiters.js`
  - `backend-v1/backend/routes/PostRoutes.js`
  - `backend-v1/backend/public/posts/PublicPostRoutes.js`
- Cách tạo:
  1. Thay các `passThroughLimiter` bằng `rateLimit(...)`.
  2. Tách ngưỡng theo loại thao tác: đọc, tạo, autosave, like/view.
  3. Nếu deploy nhiều instance, chuyển store sang Redis.
- Trạng thái: đang là pass-through, chưa chặn thật.

## 4. Nhóm bảo vệ API, dữ liệu trả về và log

### 4.1. CORS allowlist

- Mục tiêu: chỉ cho frontend hợp lệ gọi API.
- Công nghệ: package `cors`.
- File chính:
  - `backend-v1/backend/server.js`
- Cách tạo:
  1. Đọc danh sách domain từ `CORS_ORIGINS`.
  2. Cho phép localhost ở môi trường development.
  3. Nếu origin không hợp lệ, trả lỗi CORS.
- Trạng thái: đang hoạt động.

### 4.2. Security headers cơ bản

- Mục tiêu: giảm rủi ro clickjacking, MIME sniffing và lộ quyền trình duyệt.
- Công nghệ: Express response headers.
- File chính:
  - `backend-v1/backend/server.js`
- Cách tạo:
  1. Tắt `x-powered-by`.
  2. Set `X-Content-Type-Options: nosniff`.
  3. Set `X-Frame-Options: DENY`.
  4. Set `Referrer-Policy: same-origin`.
  5. Set `Permissions-Policy` để tắt geolocation/microphone/camera.
- Trạng thái: đang hoạt động.

### 4.3. Response lỗi an toàn

- Mục tiêu: không trả stack trace hoặc chi tiết lỗi nhạy cảm cho client.
- Công nghệ: Express middleware override `res.json`/`res.send`.
- File chính:
  - `backend-v1/backend/middlewares/errorResponseMiddleware.js`
- Cách tạo:
  1. Với status >= 400, ghi log nội bộ đầy đủ nhưng đã redacted.
  2. Nếu không có `res.locals.preserveErrorPayload`, client chỉ nhận `{ error: statusCode }`.
  3. Có global error handler và 404 handler.
- Trạng thái: đang hoạt động.

### 4.4. Logger có che dữ liệu nhạy cảm

- Mục tiêu: log đủ để debug nhưng không lộ password/token/cookie.
- Công nghệ: custom file logger.
- File chính:
  - `backend-v1/backend/utils/appLogger.js`
  - `backend-v1/backend/middlewares/requestLogMiddleware.js`
- Cách tạo:
  1. Tạo `redactValue()` đệ quy.
  2. Che các key như `password`, `authorization`, `cookie`, `token`, `jwt`, `secret`.
  3. Ghi log theo ngày vào `logs/backend-YYYY-MM-DD.txt`.
  4. Error log ghi thêm vào `backend-errors-YYYY-MM-DD.txt`.
- Trạng thái: đang hoạt động khi bật env log tương ứng.

### 4.5. Request lifecycle log có ngữ cảnh nghiệp vụ

- Mục tiêu: biết request thuộc trang nào, module nào, CRUD gì, user nào.
- Công nghệ: Express middleware, route log context.
- File chính:
  - `backend-v1/backend/middlewares/requestLogMiddleware.js`
  - `backend-v1/backend/server.js`
- Cách tạo:
  1. Gắn `attachRequestContext` để tạo `requestId`.
  2. Gắn `requestLifecycleLogger`.
  3. Với từng route group, gắn `attachRouteLogContext`.
  4. Logger tự suy ra `READ/CREATE/UPDATE/DELETE`, upload, login, approve, restore...
- Trạng thái: đang hoạt động khi bật `REQUEST_LOGS_ENABLED=true`; lỗi 5xx mặc định vẫn log.

### 4.6. Chuẩn hóa IP client

- Mục tiêu: rate limit/block IP chính xác sau proxy.
- Công nghệ: custom helper, `trust proxy`.
- File chính:
  - `backend-v1/backend/utils/clientIp.js`
  - `backend-v1/backend/server.js`
- Cách tạo:
  1. Đọc `x-forwarded-for`, `req.ip`, socket address.
  2. Chuẩn hóa `::ffff:`, `::1`, IP có port.
  3. Dùng helper này trong rate limit, suspicious detector, blocklist.
- Trạng thái: đang hoạt động.

## 5. Nhóm bảo vệ public API và nội dung nhập vào

### 5.1. Validate query/param cho public API

- Mục tiêu: chặn query sai định dạng trước khi truy vấn MongoDB.
- Công nghệ: Express middleware, regex validation.
- File chính:
  - `backend-v1/backend/middlewares/publicApiSecurity.js`
  - `backend-v1/backend/public/posts/PublicPostRoutes.js`
  - `backend-v1/backend/public/events/PublicEventRoutes.js`
  - `backend-v1/backend/public/experts/PublicExpertRoutes.js`
- Cách tạo:
  1. Validate `page`, `limit`, `slug`, `identifier`, date, timezone, sort.
  2. Giới hạn độ dài search keyword.
  3. Chặn control characters.
  4. Trả `400` nếu input không hợp lệ.
- Trạng thái: đang hoạt động.

### 5.2. Cache header cho public API

- Mục tiêu: giảm tải server với dữ liệu public.
- Công nghệ: HTTP cache headers.
- File chính:
  - `backend-v1/backend/middlewares/publicApiSecurity.js`
- Cách tạo:
  1. Gắn `setPublicResponseHeaders` vào public route.
  2. Set `Cache-Control: public, max-age=60, stale-while-revalidate=120`.
  3. Set `Vary: Origin`.
- Trạng thái: đang hoạt động.

### 5.3. Sanitize nội dung rich text bài viết

- Mục tiêu: giảm nguy cơ XSS từ nội dung bài viết.
- Công nghệ: custom HTML sanitizer.
- File chính:
  - `backend-v1/backend/utils/postBlockContent.js`
- Cách tạo:
  1. Xóa `<script>` và `<style>`.
  2. Chỉ giữ tag an toàn như `strong`, `em`, `mark`, `p`, `ul`, `ol`, `li`, `blockquote`, `br`, `a`.
  3. Link chỉ cho `http`, `https`, `mailto`, `tel`, `/`, `#`.
  4. Escape caption/text trước khi dựng HTML.
- Trạng thái: đang hoạt động nếu controller dùng các helper này khi lưu/render bài viết.

## 6. Nhóm upload file và xử lý ảnh an toàn

### 6.1. Giới hạn dung lượng upload

- Mục tiêu: tránh upload file quá lớn gây lỗi 413 hoặc quá tải.
- Công nghệ: `multer`, Express body limit.
- File chính:
  - `backend-v1/backend/utils/uploadConfig.js`
  - `backend-v1/backend/server.js`
  - Các middleware upload trong `backend-v1/backend/middlewares/`.
- Cách tạo:
  1. Đặt `MAX_UPLOAD_SIZE_MB = 100`.
  2. Gắn `express.json({ limit })` và `express.urlencoded({ limit })`.
  3. Với multer, đặt `limits.fileSize`.
- Trạng thái: đang hoạt động.

### 6.2. Chỉ cho upload ảnh hợp lệ

- Mục tiêu: giảm rủi ro upload file lạ.
- Công nghệ: `multer` fileFilter.
- File chính:
  - `uploadAvatar.js`, `uploadPostImages.js`, `uploadEventImage.js`, `uploadExpertImage.js`, `uploadLogo.js`, `uploadContractImages.js`.
- Cách tạo:
  1. Kiểm tra `file.mimetype`.
  2. Cho phép các MIME như `image/jpeg`, `image/png`, `image/webp`, `image/gif`.
  3. Nếu sai định dạng, trả lỗi.
- Trạng thái: đang hoạt động.

### 6.3. Đặt tên file ngẫu nhiên bằng UUID

- Mục tiêu: tránh trùng tên, tránh lộ tên file gốc, giảm rủi ro đoán đường dẫn.
- Công nghệ: `uuid`.
- File chính:
  - Các middleware upload trong `backend-v1/backend/middlewares/`.
- Cách tạo:
  1. Lấy extension từ file gốc.
  2. Sinh tên dạng `avatar_<uuid>.jpg`, `post_<uuid>.png`, `contract_<uuid>.webp`.
  3. Lưu vào thư mục module tương ứng.
- Trạng thái: đang hoạt động.

### 6.4. Tối ưu và cache ảnh upload

- Mục tiêu: ảnh tải nhanh hơn, giảm băng thông, tránh path traversal khi đọc ảnh.
- Công nghệ: `sharp`, Express static, cache key SHA-256.
- File chính:
  - `backend-v1/backend/utils/imageDelivery.js`
  - `backend-v1/backend/server.js`
- Cách tạo:
  1. Với request ảnh, kiểm tra path có nằm trong `uploads` không.
  2. Chặn truy cập `.optimized-cache` trực tiếp.
  3. Nếu client hỗ trợ WebP hoặc có query `fm=webp`, dùng `sharp` resize/convert.
  4. Clamp `width` và `quality`.
  5. Cache ảnh tối ưu trong `uploads/.optimized-cache`.
- Trạng thái: đang hoạt động.

## 7. Nhóm tự động hóa thông minh

### 7.1. Tự động publish bài viết đã hẹn giờ

- Mục tiêu: giảm thao tác thủ công khi bài viết đến giờ đăng.
- Công nghệ: `node-cron`, MongoDB update.
- File chính:
  - `backend-v1/backend/jobs/postCronJobs.js`
- Cách tạo:
  1. Cron chạy mỗi phút.
  2. Tìm bài `status=pending`, `scheduledAt <= now`, chưa xóa.
  3. Đổi sang `published`, set `publishedAt`, `approvedAt`.
- Trạng thái: có code, chạy khi bật `ENABLE_CRON_JOBS=true`.

### 7.2. Tự động publish sự kiện đã đến thời gian bắt đầu

- Mục tiêu: cập nhật trạng thái sự kiện đúng thời gian.
- Công nghệ: `node-cron`, MongoDB update.
- File chính:
  - `backend-v1/backend/jobs/eventCronJobs.js`
- Cách tạo:
  1. Cron chạy mỗi phút.
  2. Tìm event `status=pending`, `ngayBatDau <= now`.
  3. Đổi trạng thái sang `published`.
- Trạng thái: có code, chạy khi bật `ENABLE_CRON_JOBS=true`.

### 7.3. Tự động đồng bộ deadline nhiệm vụ

- Mục tiêu: đánh dấu trạng thái hạn nhiệm vụ nhất quán, tránh admin phải kiểm tra tay.
- Công nghệ: `node-cron`, controller sync job.
- File chính:
  - `backend-v1/backend/jobs/taskDeadlineCron.js`
  - `backend-v1/backend/controllers/TaskManagement_Controllers/TaskControllers.js`
- Cách tạo:
  1. Cron chạy mỗi 30 phút.
  2. Gọi `runTaskDeadlineSyncJob()`.
  3. Ghi log kết quả bằng `logger.cron`.
- Trạng thái: có code, chạy khi bật `ENABLE_CRON_JOBS=true`.

### 7.4. Hệ thống notification/audit theo hành động

- Mục tiêu: lưu vết ai đã tạo/sửa/xóa/chặn/khóa gì để admin dễ kiểm soát.
- Công nghệ: MongoDB Notification model, actor snapshot.
- File chính:
  - `backend-v1/backend/models/Notification.js`
  - `backend-v1/backend/utils/notificationLogger.js`
  - `backend-v1/backend/controllers/NotificationControllers.js`
- Cách tạo:
  1. Khi action quan trọng xảy ra, gọi `logActorNotification` hoặc `logSystemNotification`.
  2. Lưu `actorSnapshot`, `sourceModule`, `entityType`, `entityId`, `details`.
  3. Dùng `readBy` và `deletedBy` để mỗi user có trạng thái đọc/xóa riêng.
- Trạng thái: đang hoạt động.

## 8. Nhóm ổn định hệ thống và bảo vệ cấu hình

### 8.1. Preflight kiểm tra Node.js và dependency

- Mục tiêu: server dừng sớm nếu môi trường chạy sai, tránh lỗi khó hiểu.
- Công nghệ: Node child process preflight.
- File chính:
  - `backend-v1/backend/utils/runtimePreflight.js`
- Cách tạo:
  1. Kiểm tra Node version phải nằm trong `>=20 <25`.
  2. Thử import dependency quan trọng như `express`, `cors`, `dotenv`, `mongodb`, `mongoose`.
  3. Nếu fail hoặc timeout, in hướng dẫn rồi dừng server.
- Trạng thái: đang hoạt động.

### 8.2. Kết nối MongoDB có timeout và mask URI

- Mục tiêu: không treo server lâu khi DB lỗi và không lộ credential DB trong log.
- Công nghệ: Mongoose config.
- File chính:
  - `backend-v1/backend/utils/mongoConnection.js`
  - `backend-v1/backend/server.js`
- Cách tạo:
  1. Tắt `mongoose.set("bufferCommands", false)`.
  2. Set `serverSelectionTimeoutMS`, `connectTimeoutMS`, `socketTimeoutMS`.
  3. Mask username/password trong Mongo URI khi ghi log.
  4. Cấu hình pool bằng `MONGO_MAX_POOL_SIZE`.
- Trạng thái: đang hoạt động.

## 9. Các chức năng nên bổ sung/hoàn thiện tiếp

### 9.1. Bật public access guard trong `server.js`

- Lý do: code chống spam public API đã có nhưng chưa được gắn vào pipeline.
- Cách làm:
  1. Import `./src/middlewares/publicAccessGuardMiddleware.js`.
  2. Gắn `app.use(publicAccessGuardMiddleware)` trước các public routes.
  3. Test spam endpoint `/api/public/posts/.../view` để xác nhận trả `429`.

### 9.2. Thay placeholder limiter bằng limiter thật

- Lý do: `publicReadLimiter`, `publicInteractionLimiter`, `createPostLimiter`, `autosaveLimiter` hiện chỉ `next()`.
- Cách làm:
  1. Dùng `express-rate-limit` cho từng nhóm route.
  2. Với deploy nhiều server, dùng Redis store.
  3. Trả payload có `remainingSeconds` để frontend hiển thị đẹp.

### 9.3. Thêm Helmet thay cho header thủ công

- Lý do: hiện đã có security headers cơ bản, nhưng Helmet sẽ đầy đủ và dễ bảo trì hơn.
- Công nghệ: `helmet`.
- Cách làm:
  1. Cài `helmet`.
  2. `app.use(helmet({...}))`.
  3. Giữ cấu hình riêng nếu frontend cần load ảnh/font/script đặc biệt.

### 9.4. Kiểm tra nội dung file upload bằng magic bytes

- Lý do: `mimetype` có thể bị giả mạo.
- Công nghệ: `file-type` hoặc kiểm tra bằng `sharp.metadata()`.
- Cách làm:
  1. Sau khi multer nhận file, đọc vài bytes đầu hoặc dùng `sharp.metadata()`.
  2. Nếu không phải ảnh thật thì xóa file và trả lỗi.

### 9.5. Chuyển rate limit/lock in-memory sang Redis khi deploy nhiều instance

- Lý do: Map in-memory chỉ đúng trên một process/server.
- Công nghệ: Redis, rate-limit-redis.
- Cách làm:
  1. Dùng Redis làm store chung.
  2. Lưu counter theo IP/route/user.
  3. TTL tự hết hạn theo window.

### 9.6. Thêm CSRF protection nếu dùng cookie auth

- Lý do: frontend đang gửi `withCredentials: true`; nếu sau này chuyển token vào cookie, cần chống CSRF.
- Công nghệ: CSRF token hoặc SameSite cookie.
- Cách làm:
  1. Nếu vẫn dùng Bearer token trong Authorization header thì rủi ro CSRF thấp hơn.
  2. Nếu dùng cookie session, thêm CSRF token cho POST/PATCH/DELETE.

### 9.7. Thêm audit log bất biến cho hành động nguy hiểm

- Lý do: notification có thể xóa mềm theo user, còn audit bảo mật nên khó sửa/xóa.
- Công nghệ: MongoDB collection riêng hoặc append-only log.
- Cách làm:
  1. Tạo collection `AuditLog`.
  2. Ghi các action: login fail, lock account, block IP, delete account, export CSV.
  3. Chỉ admin xem, không cho xóa từ UI.

## 10. Tóm tắt công nghệ đang dùng

- Backend: Node.js, Express 5, MongoDB/Mongoose.
- Auth/security: JWT, bcryptjs, express-rate-limit, custom RBAC middleware.
- Logging/security alert: custom logger, JSONL suspicious log, rule-based detector.
- Upload/image: multer, uuid, sharp.
- Automation: node-cron.
- Frontend: React 19, Vite, Redux Toolkit, React Router, Axios.
- UI safety: protected route, permission guard, disabled submit/loading state, confirm dialog.

