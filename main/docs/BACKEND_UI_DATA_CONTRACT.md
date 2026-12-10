# BACKEND UI DATA CONTRACT

File này dùng để gửi cho AI chuyên UI. Nó mô tả backend hiện tại có thể cung cấp dữ liệu gì để giao diện hứng và render.

## Tổng quan

- Backend chạy Express tại `http://localhost:5000`.
- API base URL của frontend hiện tại là `VITE_API_URL` hoặc mặc định `http://localhost:5000/api`.
- Frontend gọi API qua `frontend/src/utils/api.js`.
- Nếu đã đăng nhập, frontend gửi header `Authorization: Bearer <accessToken>`.
- Các route dùng `requireAuth` bắt buộc có token.
- Các route dùng `optionalAuth` vẫn chạy khi chưa đăng nhập, nhưng backend sẽ dùng user demo từ database nếu cần ghi dữ liệu cá nhân. Vì vậy cần chạy seed data trước khi test flow guest.

## Auth Và User

### `POST /api/auth/register`

Tạo tài khoản mới.

Body:

```json
{
  "name": "Quang",
  "email": "quang@example.com",
  "password": "secret"
}
```

Response:

```json
{
  "user": {
    "id": "mongo-id",
    "name": "Quang",
    "email": "quang@example.com",
    "avatarUrl": "",
    "avatarColor": "emerald",
    "bio": "",
    "level": "A2",
    "goal": "Remember vocabulary longer",
    "preferences": {
      "dailyNewWords": 10,
      "dailyReviewWords": 20,
      "reminderTime": "20:00",
      "interfaceLanguage": "vi"
    }
  },
  "accessToken": "jwt",
  "refreshToken": "jwt"
}
```

### `POST /api/auth/login`

Đăng nhập. Response giống register.

Body:

```json
{
  "email": "quang@example.com",
  "password": "secret"
}
```

### `POST /api/auth/refresh`

Lấy access token mới.

Body:

```json
{
  "refreshToken": "jwt"
}
```

Response:

```json
{
  "accessToken": "jwt"
}
```

### `GET /api/auth/me`

Bắt buộc đăng nhập. Trả về user hiện tại.

Response:

```json
{
  "user": {
    "id": "mongo-id",
    "name": "Quang",
    "email": "quang@example.com",
    "avatarUrl": "",
    "avatarColor": "emerald",
    "bio": "",
    "level": "A2",
    "goal": "Remember vocabulary longer",
    "preferences": {}
  }
}
```

### `PATCH /api/auth/me`

Bắt buộc đăng nhập. Cập nhật profile.

Body có thể gửi một phần:

```json
{
  "name": "Quang Nguyen",
  "email": "quang@example.com",
  "avatarUrl": "",
  "avatarColor": "indigo",
  "bio": "I learn English every day.",
  "level": "B1",
  "goal": "Speak better at work",
  "preferences": {
    "dailyNewWords": 12,
    "dailyReviewWords": 25,
    "reminderTime": "21:00",
    "interfaceLanguage": "vi"
  }
}
```

### `POST /api/auth/logout`

Bắt buộc đăng nhập. Xóa refresh token phía server nếu có gửi.

Body:

```json
{
  "refreshToken": "jwt"
}
```

Response: `204 No Content`.

## Topics Và Vocabulary

### `GET /api/topics`

Lấy danh sách chủ đề học từ vựng.

Response:

```json
{
  "topics": [
    {
      "_id": "mongo-id",
      "name": "Bedroom",
      "nameVi": "Phòng ngủ",
      "description": "Topic description",
      "icon": "book",
      "slug": "bedroom",
      "order": 1,
      "source": "manual",
      "level": "beginner",
      "wordCount": 30
    }
  ]
}
```

UI có thể dùng để render: grid topic, filter theo level, số lượng từ, chọn topic để học.

### `GET /api/topics/:topicId/vocabulary`

Lấy danh sách từ vựng public/system trong một topic.

Response:

```json
{
  "vocabulary": [
    {
      "_id": "mongo-id",
      "topic": "topic-id",
      "set": null,
      "owner": null,
      "word": "Mirror",
      "ipa": "/ˈmɪrər/",
      "meaningVi": "Gương",
      "example": "There is a mirror in my bedroom.",
      "partOfSpeech": "noun",
      "image": "mirror",
      "audioUrl": "",
      "memoryHint": "",
      "source": "system",
      "sourceRef": "",
      "visibility": "system"
    }
  ]
}
```

UI có thể dùng để render: vocabulary card, flashcard, study list, topic detail.

## Sets Cá Nhân

Các route `/api/sets` bắt buộc đăng nhập.

### `GET /api/sets?scope=all`

Lấy bộ từ user được phép thấy.

- `scope=all`: system, public, và set của chính user.
- `scope=mine`: chỉ set của chính user.

Response:

```json
{
  "sets": [
    {
      "_id": "mongo-id",
      "title": "Business hay quên",
      "description": "Bộ từ cá nhân",
      "owner": "user-id",
      "topic": {
        "_id": "topic-id",
        "name": "Business",
        "nameVi": "Kinh doanh",
        "icon": "briefcase",
        "slug": "business"
      },
      "visibility": "private",
      "source": "manual",
      "sourceRef": "",
      "wordCount": 12,
      "tags": ["work"]
    }
  ]
}
```

### `POST /api/sets`

Tạo bộ từ mới.

Body:

```json
{
  "title": "Business hay quên",
  "description": "Bộ từ cá nhân để luyện công việc",
  "visibility": "private",
  "tags": ["work", "office"]
}
```

Response:

```json
{
  "set": {
    "_id": "mongo-id",
    "title": "Business hay quên",
    "description": "Bộ từ cá nhân để luyện công việc",
    "visibility": "private",
    "owner": "user-id",
    "source": "manual",
    "tags": ["work", "office"],
    "wordCount": 0
  }
}
```

### `GET /api/sets/:setId`

Lấy chi tiết một bộ từ và danh sách từ trong bộ đó.

Response:

```json
{
  "set": {
    "_id": "set-id",
    "title": "Business hay quên",
    "description": "Bộ từ cá nhân",
    "visibility": "private",
    "wordCount": 2,
    "tags": []
  },
  "words": [
    {
      "_id": "word-id",
      "set": "set-id",
      "owner": "user-id",
      "word": "Revenue",
      "ipa": "/ˈrevənjuː/",
      "meaningVi": "Doanh thu",
      "example": "The company increased its revenue.",
      "partOfSpeech": "noun",
      "image": "briefcase",
      "source": "user",
      "visibility": "private"
    }
  ]
}
```

### `PATCH /api/sets/:setId`

Cập nhật set. Chỉ owner được sửa.

Body có thể gửi một phần:

```json
{
  "title": "Business Core",
  "description": "Updated description",
  "visibility": "public",
  "tags": ["business"]
}
```

Response:

```json
{
  "set": {}
}
```

### `POST /api/sets/:setId/words`

Thêm từ vào set. Chỉ owner được thêm.

Body:

```json
{
  "word": "Deadline",
  "meaningVi": "Hạn chót",
  "ipa": "/ˈdedlaɪn/",
  "example": "The deadline is Friday.",
  "partOfSpeech": "noun",
  "image": "timer"
}
```

Response:

```json
{
  "vocabulary": {},
  "set": {}
}
```

### `PATCH /api/sets/:setId/words/:wordId`

Cập nhật từ trong set.

Body có thể gửi một phần:

```json
{
  "word": "Deadline",
  "meaningVi": "Hạn chót",
  "ipa": "",
  "example": "",
  "partOfSpeech": "noun",
  "image": "timer"
}
```

Response:

```json
{
  "vocabulary": {}
}
```

## Study, SRS, Review

Các route `/api/study` bắt buộc đăng nhập.

### `GET /api/study/stats`

Lấy thống kê học tập.

Response:

```json
{
  "stats": {
    "learnedWords": 10,
    "totalWords": 600,
    "dueToday": 5,
    "accuracy": 82,
    "topicCount": 20,
    "weakTopics": [
      {
        "id": "topic-id",
        "name": "Bedroom",
        "nameVi": "Phòng ngủ",
        "icon": "bed",
        "count": 3
      }
    ]
  }
}
```

UI có thể dùng để render: dashboard cards, review badge, progress panel, weak topic list.

### `GET /api/study/due`

Lấy các thẻ cần ôn hôm nay.

Response:

```json
{
  "dueCards": [
    {
      "_id": "card-id",
      "user": "user-id",
      "vocabulary": {
        "_id": "word-id",
        "word": "Mirror",
        "meaningVi": "Gương",
        "example": "There is a mirror in my bedroom.",
        "topic": {
          "_id": "topic-id",
          "name": "Bedroom",
          "nameVi": "Phòng ngủ",
          "icon": "bed"
        }
      },
      "easeFactor": 2.5,
      "interval": 1,
      "repetitions": 1,
      "dueAt": "2026-07-07T00:00:00.000Z",
      "lastRating": "normal",
      "favorite": false,
      "history": []
    }
  ]
}
```

### `POST /api/study/rate`

Chấm mức nhớ của một từ. Rating hợp lệ: `forgot`, `hard`, `normal`, `easy`.

Body:

```json
{
  "vocabularyId": "word-id",
  "rating": "normal"
}
```

Response:

```json
{
  "card": {
    "_id": "card-id",
    "vocabulary": {},
    "easeFactor": 2.5,
    "interval": 3,
    "repetitions": 2,
    "dueAt": "2026-07-10T00:00:00.000Z",
    "lastRating": "normal",
    "favorite": false,
    "history": []
  }
}
```

### `PATCH /api/study/favorite/:vocabularyId`

Bật/tắt yêu thích một từ.

Response:

```json
{
  "favorite": true
}
```

## AI Study Plan

### `GET /api/ai/study-plan`

Bắt buộc đăng nhập. Tạo kế hoạch học cá nhân dựa trên review cards, weak topics và preferences.

Response:

```json
{
  "metrics": {
    "learnedWords": 10,
    "dueToday": 5,
    "accuracy": 82,
    "weakTopics": [],
    "preferences": {}
  },
  "plan": {
    "summaryVi": "Kế hoạch học hôm nay",
    "blocks": [],
    "recommendations": []
  }
}
```

Shape cụ thể của `plan` phụ thuộc `aiService`, UI nên render linh hoạt theo field có trong response.

## Community

Các route `/api/community` dùng optional auth.

### `GET /api/community/posts`

Lấy bài viết public đang active.

Response:

```json
{
  "posts": [
    {
      "_id": "post-id",
      "author": {
        "_id": "user-id",
        "name": "Quang",
        "email": "quang@example.com",
        "avatarUrl": "",
        "avatarColor": "emerald",
        "bio": "",
        "level": "A2",
        "goal": "Remember vocabulary longer"
      },
      "title": "My best memory tip",
      "content": "Post body",
      "type": "tip",
      "linkedSet": {
        "_id": "set-id",
        "title": "Business",
        "description": "",
        "wordCount": 20,
        "visibility": "public",
        "tags": []
      },
      "tags": ["memory"],
      "media": [],
      "visibility": "public",
      "status": "active",
      "pinned": false,
      "likeCount": 3,
      "commentCount": 2,
      "viewCount": 0,
      "likedByMe": false,
      "commentsPreview": []
    }
  ]
}
```

### `POST /api/community/posts`

Tạo bài viết community.

Body:

```json
{
  "title": "My set",
  "content": "I want to share this set.",
  "type": "set-share",
  "linkedSet": "set-id",
  "tags": ["business"]
}
```

Response:

```json
{
  "post": {}
}
```

### `GET /api/community/posts/:postId/comments`

Lấy comment của bài viết.

Response:

```json
{
  "comments": [
    {
      "_id": "comment-id",
      "post": "post-id",
      "author": {},
      "parent": null,
      "content": "Great tip",
      "status": "active",
      "likeCount": 0
    }
  ]
}
```

### `POST /api/community/posts/:postId/comments`

Thêm comment.

Body:

```json
{
  "content": "Great tip",
  "parent": null
}
```

Response:

```json
{
  "comment": {},
  "commentCount": 3
}
```

### `POST /api/community/posts/:postId/reactions`

Toggle reaction cho post.

Body:

```json
{
  "reaction": "like"
}
```

Response:

```json
{
  "liked": true,
  "likeCount": 4
}
```

### `GET /api/community/leaderboard?period=weekly`

Lấy bảng xếp hạng. `period`: `daily`, `weekly`, `monthly`.

Response:

```json
{
  "entries": [
    {
      "_id": "entry-id",
      "user": {},
      "period": "weekly",
      "periodKey": "2026-W28",
      "rank": 1,
      "xp": 1200,
      "streakDays": 7,
      "learnedWords": 80,
      "reviewedWords": 120,
      "speakingMinutes": 45,
      "writingSubmissions": 3
    }
  ]
}
```

## Writing

Các route `/api/writing` dùng optional auth.

### `GET /api/writing/prompts`

Lấy đề viết active.

Response:

```json
{
  "prompts": [
    {
      "_id": "prompt-id",
      "title": "Write a work email",
      "description": "Prompt description",
      "type": "work-email",
      "level": "beginner",
      "targetWords": 80,
      "tags": ["work"],
      "sampleAnswer": "",
      "active": true
    }
  ]
}
```

### `GET /api/writing/submissions`

Lấy 20 bài viết gần nhất của user/demo user.

Response:

```json
{
  "submissions": [
    {
      "_id": "submission-id",
      "prompt": {
        "_id": "prompt-id",
        "title": "Write a work email",
        "type": "work-email",
        "level": "beginner"
      },
      "text": "My answer",
      "wordCount": 80,
      "score": 75,
      "band": "B1",
      "status": "reviewed",
      "feedback": {
        "summaryVi": "",
        "grammarVi": "",
        "vocabularyVi": "",
        "nextSteps": [],
        "corrections": [
          {
            "original": "want improve",
            "suggestion": "want to improve",
            "reasonVi": "Sau want cần dùng to + verb."
          }
        ]
      }
    }
  ]
}
```

### `POST /api/writing/submissions`

Gửi bài viết để AI chấm.

Body:

```json
{
  "promptId": "prompt-id",
  "text": "I want to improve my English..."
}
```

Response:

```json
{
  "submission": {}
}
```

### `DELETE /api/writing/submissions/:submissionId`

Xóa bài viết của user/demo user.

Response: `204 No Content`.

## Speaking

Các route `/api/speaking` dùng optional auth.

### `GET /api/speaking/scenarios`

Lấy tình huống luyện nói.

Response:

```json
{
  "scenarios": [
    {
      "_id": "scenario-id",
      "title": "Order coffee",
      "description": "Practice ordering coffee",
      "topic": {
        "_id": "topic-id",
        "name": "Cafe",
        "nameVi": "Quán cà phê",
        "icon": "coffee",
        "slug": "cafe"
      },
      "level": "beginner",
      "situation": "At a cafe",
      "goals": ["Ask politely"],
      "suggestedVocabulary": ["I'd like", "Could I have"],
      "tutor": {
        "name": "Emma",
        "avatar": "teacher",
        "voiceId": "emma",
        "accent": "US",
        "gender": "female"
      },
      "active": true
    }
  ]
}
```

### `GET /api/speaking/sessions`

Lấy 20 phiên luyện nói gần nhất.

Response:

```json
{
  "sessions": [
    {
      "_id": "session-id",
      "scenario": {
        "_id": "scenario-id",
        "title": "Order coffee",
        "level": "beginner",
        "situation": "At a cafe"
      },
      "tutorSnapshot": {},
      "status": "active",
      "messages": [],
      "metrics": {
        "pronunciation": 76,
        "grammar": 74,
        "fluency": 70,
        "confidence": 72,
        "durationSec": 0
      }
    }
  ]
}
```

### `POST /api/speaking/sessions`

Tạo phiên luyện nói.

Body:

```json
{
  "scenarioId": "scenario-id",
  "tutor": {
    "name": "Emma",
    "voiceId": "emma"
  }
}
```

Response:

```json
{
  "session": {}
}
```

### `POST /api/speaking/sessions/:sessionId/messages`

Gửi tin nhắn user và nhận phản hồi AI.

Body:

```json
{
  "text": "I would like a latte, please."
}
```

Response:

```json
{
  "session": {
    "messages": [
      {
        "role": "user",
        "text": "I would like a latte, please.",
        "feedbackVi": "",
        "createdAt": "2026-07-07T00:00:00.000Z"
      },
      {
        "role": "ai",
        "text": "Good answer...",
        "feedbackVi": "Câu trả lời ổn.",
        "createdAt": "2026-07-07T00:00:00.000Z"
      }
    ],
    "metrics": {
      "pronunciation": 80,
      "grammar": 82,
      "fluency": 78,
      "confidence": 75,
      "durationSec": 45
    }
  }
}
```

### `DELETE /api/speaking/sessions/:sessionId`

Xóa phiên luyện nói.

Response: `204 No Content`.

## AI Conversation

Các route `/api/conversations` dùng optional auth.

### `GET /api/conversations/sessions`

Lấy 20 phiên hội thoại gần nhất.

Response:

```json
{
  "sessions": [
    {
      "_id": "session-id",
      "title": "Self introduction practice",
      "persona": {
        "name": "Emma",
        "role": "AI English tutor",
        "avatar": "teacher",
        "voiceId": "emma"
      },
      "status": "active",
      "messages": [],
      "metrics": {
        "pronunciation": 80,
        "grammar": 78,
        "fluency": 74
      }
    }
  ]
}
```

### `POST /api/conversations/sessions`

Tạo phiên hội thoại.

Body:

```json
{
  "title": "Interview practice",
  "persona": {
    "name": "Emma",
    "role": "Interviewer",
    "avatar": "teacher",
    "voiceId": "emma"
  }
}
```

Response:

```json
{
  "session": {}
}
```

### `POST /api/conversations/sessions/:sessionId/messages`

Gửi tin nhắn và nhận phản hồi AI.

Body:

```json
{
  "text": "I want to improve my interview answers."
}
```

Response:

```json
{
  "session": {
    "messages": [
      {
        "role": "user",
        "text": "I want to improve my interview answers."
      },
      {
        "role": "ai",
        "text": "Nice...",
        "feedbackVi": "Hãy mở rộng câu thêm lý do."
      }
    ],
    "metrics": {
      "pronunciation": 82,
      "grammar": 84,
      "fluency": 80
    }
  }
}
```

### `DELETE /api/conversations/sessions/:sessionId`

Xóa phiên hội thoại.

Response: `204 No Content`.

## Memory Palace

Các route `/api/memory-palace` dùng optional auth.

### `GET /api/memory-palace`

Lấy memory palace của user/demo user.

Response:

```json
{
  "palaces": [
    {
      "_id": "palace-id",
      "topic": {
        "_id": "topic-id",
        "name": "Bedroom",
        "nameVi": "Phòng ngủ",
        "icon": "bed"
      },
      "imageUrl": "memory-palace://...",
      "imageUrls": ["memory-palace://..."],
      "detectedObjects": [
        {
          "name": "bed",
          "confidence": 0.9,
          "viewIndex": 0,
          "box": {
            "x": 0,
            "y": 0,
            "width": 100,
            "height": 100
          },
          "position3d": {
            "x": 0,
            "y": 0,
            "z": 0
          }
        }
      ],
      "labels": [
        {
          "word": "Bed",
          "meaningVi": "Giường",
          "x": 120,
          "y": 80,
          "z": 0,
          "icon": "pin"
        }
      ],
      "scene3d": {
        "room": {
          "width": 8,
          "height": 3.2,
          "depth": 7
        },
        "imageCount": 1,
        "reconstructionMode": "ai-estimated",
        "objects": [
          {
            "id": "obj-1",
            "name": "bed",
            "word": "Bed",
            "meaningVi": "Giường",
            "icon": "pin",
            "position": {
              "x": 0,
              "y": 0,
              "z": 0
            },
            "scale": {
              "x": 1,
              "y": 1,
              "z": 1
            },
            "color": "#10b981"
          }
        ]
      }
    }
  ]
}
```

### `POST /api/memory-palace/scan`

Upload ảnh phòng để backend dùng vision service phân tích object, gắn từ vựng và tạo scene 3D.

Request là `multipart/form-data`.

Fields:

- `topicId`: Mongo id hoặc slug topic.
- `image`: một ảnh.
- `images`: tối đa 8 ảnh.

Response:

```json
{
  "palace": {}
}
```

UI có thể dùng để render: upload ảnh, trạng thái scan, nhãn 2D trên ảnh, scene 3D từ `scene3d.objects`.

## Model Chính Cho UI

### User

```json
{
  "id": "mongo-id",
  "name": "string",
  "email": "string",
  "avatarUrl": "string",
  "avatarColor": "emerald",
  "bio": "string",
  "level": "A2",
  "goal": "string",
  "preferences": {
    "dailyNewWords": 10,
    "dailyReviewWords": 20,
    "reminderTime": "20:00",
    "interfaceLanguage": "vi"
  }
}
```

### Topic

```json
{
  "_id": "mongo-id",
  "slug": "string",
  "name": "string",
  "nameVi": "string",
  "description": "string",
  "icon": "string",
  "order": 0,
  "source": "manual",
  "level": "beginner"
}
```

### Vocabulary

```json
{
  "_id": "mongo-id",
  "topic": "topic-id",
  "set": "set-id",
  "owner": "user-id",
  "word": "string",
  "ipa": "string",
  "meaningVi": "string",
  "example": "string",
  "partOfSpeech": "noun",
  "image": "string",
  "audioUrl": "string",
  "memoryHint": "string",
  "source": "system",
  "sourceRef": "string",
  "visibility": "system"
}
```

### ReviewCard

```json
{
  "_id": "mongo-id",
  "user": "user-id",
  "vocabulary": {},
  "easeFactor": 2.5,
  "interval": 0,
  "repetitions": 0,
  "dueAt": "date",
  "lastRating": "normal",
  "favorite": false,
  "history": [
    {
      "rating": "normal",
      "reviewedAt": "date",
      "interval": 1,
      "easeFactor": 2.5
    }
  ]
}
```

### WritingSubmission

```json
{
  "_id": "mongo-id",
  "prompt": {},
  "text": "string",
  "wordCount": 80,
  "score": 75,
  "band": "B1",
  "status": "reviewed",
  "feedback": {
    "summaryVi": "string",
    "grammarVi": "string",
    "vocabularyVi": "string",
    "nextSteps": [],
    "corrections": []
  }
}
```

### SpeakingSession Và ConversationSession

Hai model này đều có dạng chính là `messages` và `metrics`.

```json
{
  "_id": "mongo-id",
  "title": "string",
  "persona": {},
  "scenario": {},
  "status": "active",
  "messages": [
    {
      "role": "user",
      "text": "string",
      "feedbackVi": "string",
      "createdAt": "date"
    }
  ],
  "metrics": {
    "pronunciation": 80,
    "grammar": 80,
    "fluency": 80,
    "confidence": 80,
    "durationSec": 45
  }
}
```

## API Đang Được Frontend Gọi Hiện Tại

Các file live UI hiện tại đang gọi trực tiếp các endpoint này:

- `AuthContext.jsx`: `/auth/login`, `/auth/register`, `/auth/me`, `/auth/logout`.
- `CommunitySocialPage.jsx`: `/community/posts`, `/community/posts/:postId/reactions`, `/community/posts/:postId/comments`.
- `WritingPracticeLivePage.jsx`: `/writing/prompts`, `/writing/submissions`, `/writing/submissions/:submissionId`.
- `SpeakingPracticeVoicePage.jsx`: `/speaking/scenarios`, `/speaking/sessions`, `/speaking/sessions/:sessionId/messages`, `/speaking/sessions/:sessionId`.
- `AiConversationSpeechPage.jsx`: `/conversations/sessions`, `/conversations/sessions/:sessionId/messages`, `/conversations/sessions/:sessionId`.
- `MemoryPalaceModePage.jsx`: `/memory-palace/scan`.

Các page khác trong `App.jsx` hiện còn dùng mock/state nội bộ nhiều. Nếu AI UI muốn chuyển sang data thật, ưu tiên nối thêm:

- Dashboard: `GET /api/study/stats`.
- Explore topic: `GET /api/topics`, `GET /api/topics/:topicId/vocabulary`.
- Review: `GET /api/study/due`, `POST /api/study/rate`.
- My sets: `GET /api/sets`, `POST /api/sets`, `GET /api/sets/:setId`, `POST /api/sets/:setId/words`.
- AI coach: `GET /api/ai/study-plan`.

