export const demoUsers = [
  {
    key: 'admin',
    name: 'Administrator',
    username: 'admin',
    email: 'admin@vocabai.local',
    password: '123456',
    role: 'admin',
    avatarColor: 'emerald',
    bio: 'Quản trị hệ thống VocabAI và theo dõi chất lượng dữ liệu học tập.',
    level: 'B2',
    goal: 'Keep the learning platform reliable',
    coverUrl: '',
    preferences: {
      dailyNewWords: 12,
      dailyReviewWords: 28,
      reminderTime: '20:00',
      interfaceLanguage: 'vi',
      theme: 'light',
      notificationsEnabled: true
    }
  },
  {
    key: 'demo',
    name: 'Demo Learner',
    username: 'demo',
    email: 'demo@example.com',
    password: '123456',
    role: 'student',
    avatarColor: 'violet',
    bio: 'Tôi học tiếng Anh mỗi ngày để nhớ từ lâu hơn và giao tiếp tự tin hơn trong công việc.',
    level: 'A2',
    goal: 'Remember vocabulary longer',
    coverUrl: '',
    preferences: {
      dailyNewWords: 10,
      dailyReviewWords: 20,
      reminderTime: '19:30',
      interfaceLanguage: 'vi',
      theme: 'light',
      notificationsEnabled: true
    }
  },
  {
    key: 'student',
    name: 'Minh Anh',
    username: 'minhanh',
    email: 'minhanh@vocabai.local',
    password: '123456',
    role: 'student',
    avatarColor: 'amber',
    bio: 'Đang xây dựng thói quen học từ vựng và luyện nói mỗi tối.',
    level: 'B1',
    goal: 'Speak naturally in travel and work situations',
    coverUrl: '',
    preferences: {
      dailyNewWords: 8,
      dailyReviewWords: 18,
      reminderTime: '21:00',
      interfaceLanguage: 'vi',
      theme: 'light',
      notificationsEnabled: true
    }
  },
  {
    key: 'teacher',
    name: 'Linh Coach',
    username: 'linhcoach',
    email: 'linhcoach@vocabai.local',
    password: '123456',
    role: 'teacher',
    avatarColor: 'emerald',
    bio: 'Giáo viên đồng hành, chuyên gợi ý lộ trình học từ vựng và speaking theo ngữ cảnh.',
    level: 'C1',
    goal: 'Help learners build confident English routines',
    coverUrl: '',
    preferences: {
      dailyNewWords: 14,
      dailyReviewWords: 32,
      reminderTime: '18:45',
      interfaceLanguage: 'vi',
      theme: 'light',
      notificationsEnabled: true
    }
  },
  {
    key: 'khoa',
    name: 'Anh Khoa',
    username: 'anhkhoa',
    email: 'anhkhoa@vocabai.local',
    password: '123456',
    role: 'student',
    avatarColor: 'zinc',
    bio: 'Mình luyện tiếng Anh để thuyết trình dự án và trao đổi tự tin hơn với khách hàng.',
    level: 'B1',
    goal: 'Present projects clearly in English',
    coverUrl: '',
    preferences: {
      dailyNewWords: 12,
      dailyReviewWords: 24,
      reminderTime: '20:15',
      interfaceLanguage: 'vi',
      theme: 'light',
      notificationsEnabled: true
    }
  },
  {
    key: 'maichi',
    name: 'Mai Chi',
    username: 'maichi',
    email: 'maichi@vocabai.local',
    password: '123456',
    role: 'student',
    avatarColor: 'violet',
    bio: 'Đang ôn IELTS Writing và học thêm collocation để viết tự nhiên hơn.',
    level: 'B2',
    goal: 'Improve IELTS writing and academic vocabulary',
    coverUrl: '',
    preferences: {
      dailyNewWords: 9,
      dailyReviewWords: 26,
      reminderTime: '21:15',
      interfaceLanguage: 'vi',
      theme: 'light',
      notificationsEnabled: true
    }
  },
  {
    key: 'thanhvy',
    name: 'Thanh Vy',
    username: 'thanhvy',
    email: 'thanhvy@vocabai.local',
    password: '123456',
    role: 'student',
    avatarColor: 'amber',
    bio: 'Mình học từ theo chủ đề du lịch, sân bay và hội thoại đời sống.',
    level: 'A2',
    goal: 'Travel with smoother English',
    coverUrl: '',
    preferences: {
      dailyNewWords: 8,
      dailyReviewWords: 18,
      reminderTime: '19:45',
      interfaceLanguage: 'vi',
      theme: 'light',
      notificationsEnabled: true
    }
  },
  {
    key: 'quanghuy',
    name: 'Quang Huy',
    username: 'quanghuy',
    email: 'quanghuy@vocabai.local',
    password: '123456',
    role: 'student',
    avatarColor: 'emerald',
    bio: 'Mỗi ngày mình ôn flashcard, nói 10 phút và đưa từ khó vào Memory Palace.',
    level: 'B1',
    goal: 'Keep a consistent active recall streak',
    coverUrl: '',
    preferences: {
      dailyNewWords: 11,
      dailyReviewWords: 22,
      reminderTime: '20:30',
      interfaceLanguage: 'vi',
      theme: 'light',
      notificationsEnabled: true
    }
  }
];

export const demoCustomSets = [
  {
    key: 'business-weak-words',
    ownerKey: 'demo',
    title: 'Business hay quên',
    description: 'Bộ từ cá nhân để luyện những từ công việc dễ quên.',
    icon: 'briefcase',
    visibility: 'private',
    tags: ['business', 'personal', 'weak-words'],
    words: [
      {
        id: 'revenue',
        word: 'Revenue',
        ipa: '/ˈrevənjuː/',
        meaningVi: 'Doanh thu',
        example: 'The company increased its revenue.',
        partOfSpeech: 'noun',
        image: '💼'
      },
      {
        id: 'deadline',
        word: 'Deadline',
        ipa: '/ˈdedlaɪn/',
        meaningVi: 'Hạn chót',
        example: 'The deadline is Friday.',
        partOfSpeech: 'noun',
        image: '⏱️'
      },
      {
        id: 'negotiate',
        word: 'Negotiate',
        ipa: '/nɪˈɡoʊʃieɪt/',
        meaningVi: 'Đàm phán',
        example: 'We need to negotiate the contract.',
        partOfSpeech: 'verb',
        image: '🤝'
      },
      {
        id: 'invoice',
        word: 'Invoice',
        ipa: '/ˈɪnvɔɪs/',
        meaningVi: 'Hóa đơn',
        example: 'Please send the invoice today.',
        partOfSpeech: 'noun',
        image: '🧾'
      }
    ]
  },
  {
    key: 'airport-survival',
    ownerKey: 'student',
    title: 'Airport Survival English',
    description: 'Các câu và từ cần nhớ khi đi sân bay, check-in và nhập cảnh.',
    icon: 'plane',
    visibility: 'public',
    tags: ['travel', 'airport', 'speaking'],
    words: [
      {
        id: 'boarding-pass',
        word: 'Boarding pass',
        ipa: '/ˈbɔːrdɪŋ pæs/',
        meaningVi: 'Thẻ lên máy bay',
        example: 'May I see your boarding pass?',
        partOfSpeech: 'noun phrase',
        image: '🎫'
      },
      {
        id: 'departure-gate',
        word: 'Departure gate',
        ipa: '/dɪˈpɑːrtʃər ɡeɪt/',
        meaningVi: 'Cổng khởi hành',
        example: 'The departure gate is B12.',
        partOfSpeech: 'noun phrase',
        image: '✈️'
      },
      {
        id: 'luggage',
        word: 'Luggage',
        ipa: '/ˈlʌɡɪdʒ/',
        meaningVi: 'Hành lý',
        example: 'My luggage is missing.',
        partOfSpeech: 'noun',
        image: '🧳'
      },
      {
        id: 'customs',
        word: 'Customs',
        ipa: '/ˈkʌstəmz/',
        meaningVi: 'Hải quan',
        example: 'We have to go through customs.',
        partOfSpeech: 'noun',
        image: '🛂'
      }
    ]
  },
  {
    key: 'ielts-writing-collocations',
    ownerKey: 'maichi',
    title: 'IELTS Writing Collocations',
    description: 'Cụm từ học thuật để viết Task 2 mạch lạc và tự nhiên hơn.',
    icon: 'edit',
    visibility: 'public',
    tags: ['ielts', 'writing', 'academic'],
    words: [
      {
        id: 'significant-impact',
        word: 'Significant impact',
        ipa: '/sɪɡˈnɪfɪkənt ˈɪmpækt/',
        meaningVi: 'Tác động đáng kể',
        example: 'Technology has a significant impact on education.',
        partOfSpeech: 'noun phrase',
        image: '📈'
      },
      {
        id: 'take-measures',
        word: 'Take measures',
        ipa: '/teɪk ˈmeʒərz/',
        meaningVi: 'Thực hiện biện pháp',
        example: 'Governments should take measures to reduce pollution.',
        partOfSpeech: 'verb phrase',
        image: '🛠️'
      },
      {
        id: 'long-term-benefit',
        word: 'Long-term benefit',
        ipa: '/ˌlɔːŋ ˈtɜːrm ˈbenɪfɪt/',
        meaningVi: 'Lợi ích lâu dài',
        example: 'Reading brings long-term benefits to learners.',
        partOfSpeech: 'noun phrase',
        image: '🌱'
      },
      {
        id: 'public-awareness',
        word: 'Public awareness',
        ipa: '/ˈpʌblɪk əˈwernəs/',
        meaningVi: 'Nhận thức cộng đồng',
        example: 'Public awareness can change daily habits.',
        partOfSpeech: 'noun phrase',
        image: '📣'
      }
    ]
  },
  {
    key: 'client-meeting-phrases',
    ownerKey: 'khoa',
    title: 'Client Meeting Phrases',
    description: 'Câu ngắn dùng khi họp với khách hàng và trình bày tiến độ.',
    icon: 'presentation',
    visibility: 'public',
    tags: ['business', 'meeting', 'presentation'],
    words: [
      {
        id: 'walk-through',
        word: 'Walk through',
        ipa: '/wɔːk θruː/',
        meaningVi: 'Trình bày từng bước',
        example: 'Let me walk you through the project timeline.',
        partOfSpeech: 'phrasal verb',
        image: '🧭'
      },
      {
        id: 'scope',
        word: 'Scope',
        ipa: '/skoʊp/',
        meaningVi: 'Phạm vi công việc',
        example: 'The scope of this phase is quite clear.',
        partOfSpeech: 'noun',
        image: '📌'
      },
      {
        id: 'milestone',
        word: 'Milestone',
        ipa: '/ˈmaɪlstoʊn/',
        meaningVi: 'Cột mốc',
        example: 'The next milestone is the testing phase.',
        partOfSpeech: 'noun',
        image: '🏁'
      },
      {
        id: 'follow-up',
        word: 'Follow up',
        ipa: '/ˈfɑːloʊ ʌp/',
        meaningVi: 'Theo dõi / phản hồi tiếp',
        example: 'I will follow up with a detailed email.',
        partOfSpeech: 'phrasal verb',
        image: '📨'
      }
    ]
  },
  {
    key: 'travel-small-talk',
    ownerKey: 'thanhvy',
    title: 'Travel Small Talk',
    description: 'Từ và cụm câu để bắt chuyện nhẹ nhàng khi đi du lịch.',
    icon: 'map',
    visibility: 'public',
    tags: ['travel', 'small-talk', 'daily'],
    words: [
      {
        id: 'recommendation',
        word: 'Recommendation',
        ipa: '/ˌrekəmenˈdeɪʃn/',
        meaningVi: 'Lời gợi ý',
        example: 'Do you have any restaurant recommendations?',
        partOfSpeech: 'noun',
        image: '⭐'
      },
      {
        id: 'local-food',
        word: 'Local food',
        ipa: '/ˈloʊkl fuːd/',
        meaningVi: 'Món ăn địa phương',
        example: 'I would love to try local food.',
        partOfSpeech: 'noun phrase',
        image: '🍜'
      },
      {
        id: 'nearby',
        word: 'Nearby',
        ipa: '/ˌnɪrˈbaɪ/',
        meaningVi: 'Gần đây',
        example: 'Is there a bus stop nearby?',
        partOfSpeech: 'adverb',
        image: '📍'
      },
      {
        id: 'souvenir',
        word: 'Souvenir',
        ipa: '/ˌsuːvəˈnɪr/',
        meaningVi: 'Quà lưu niệm',
        example: 'I bought a small souvenir for my friend.',
        partOfSpeech: 'noun',
        image: '🎁'
      }
    ]
  },
  {
    key: 'active-recall-routine',
    ownerKey: 'quanghuy',
    title: 'Active Recall Routine',
    description: 'Các từ mô tả thói quen ôn tập, phản xạ và ghi nhớ dài hạn.',
    icon: 'brain',
    visibility: 'private',
    tags: ['active-recall', 'study-routine', 'memory'],
    words: [
      {
        id: 'retrieve',
        word: 'Retrieve',
        ipa: '/rɪˈtriːv/',
        meaningVi: 'Gợi nhớ / truy xuất',
        example: 'Try to retrieve the word before checking the answer.',
        partOfSpeech: 'verb',
        image: '🧠'
      },
      {
        id: 'spaced-repetition',
        word: 'Spaced repetition',
        ipa: '/speɪst ˌrepəˈtɪʃn/',
        meaningVi: 'Lặp lại ngắt quãng',
        example: 'Spaced repetition helps you remember longer.',
        partOfSpeech: 'noun phrase',
        image: '📆'
      },
      {
        id: 'memory-cue',
        word: 'Memory cue',
        ipa: '/ˈmeməri kjuː/',
        meaningVi: 'Gợi ý ghi nhớ',
        example: 'A picture can become a strong memory cue.',
        partOfSpeech: 'noun phrase',
        image: '🧩'
      },
      {
        id: 'recall-session',
        word: 'Recall session',
        ipa: '/rɪˈkɔːl ˈseʃn/',
        meaningVi: 'Buổi ôn gợi nhớ',
        example: 'I do a recall session every evening.',
        partOfSpeech: 'noun phrase',
        image: '🔁'
      }
    ]
  }
];

export const reviewSeedConfig = {
  systemWordLimit: 140,
  ratings: ['easy', 'normal', 'hard', 'forgot'],
  favoriteEvery: 7,
  profiles: [
    { userKey: 'demo', limit: 92, offset: 0, dueEvery: 3, favoriteEvery: 7, includeCustomWords: true },
    { userKey: 'student', limit: 64, offset: 1, dueEvery: 4, favoriteEvery: 6 },
    { userKey: 'admin', limit: 48, offset: 2, dueEvery: 5, favoriteEvery: 9 },
    { userKey: 'teacher', limit: 72, offset: 1, dueEvery: 6, favoriteEvery: 8 },
    { userKey: 'khoa', limit: 58, offset: 0, dueEvery: 4, favoriteEvery: 6 },
    { userKey: 'maichi', limit: 76, offset: 1, dueEvery: 5, favoriteEvery: 7 },
    { userKey: 'thanhvy', limit: 42, offset: 2, dueEvery: 3, favoriteEvery: 5 },
    { userKey: 'quanghuy', limit: 68, offset: 0, dueEvery: 4, favoriteEvery: 6 }
  ]
};

export const bedroomMemoryPalaceSeed = {
  topicSlug: 'topic-007-phong-ngu',
  ownerKey: 'demo',
  imageUrls: [
    'memory-palace://seed-bedroom-front.jpg',
    'memory-palace://seed-bedroom-left.jpg',
    'memory-palace://seed-bedroom-desk.jpg'
  ],
  detectedObjects: [
    {
      name: 'Bed',
      confidence: 0.94,
      viewIndex: 0,
      box: { x: 18, y: 58, width: 28, height: 24 },
      position3d: { x: -2.4, y: 0.35, z: 1.6 }
    },
    {
      name: 'Lamp',
      confidence: 0.9,
      viewIndex: 1,
      box: { x: 42, y: 38, width: 10, height: 28 },
      position3d: { x: -1.1, y: 0.8, z: 2.0 }
    },
    {
      name: 'Mirror',
      confidence: 0.86,
      viewIndex: 2,
      box: { x: 8, y: 22, width: 15, height: 30 },
      position3d: { x: -3.7, y: 1.55, z: 0.6 }
    },
    {
      name: 'Curtain',
      confidence: 0.88,
      viewIndex: 2,
      box: { x: 72, y: 20, width: 18, height: 46 },
      position3d: { x: 3.6, y: 1.6, z: -1.0 }
    }
  ]
};

export const communitySeed = {
  posts: [
    {
      key: 'airport-survival-share',
      authorKey: 'student',
      linkedSetKey: 'airport-survival',
      title: 'Bộ từ Airport Survival cho người mới đi du lịch',
      content:
        'Mình gom các từ cần dùng khi check-in, hỏi cổng bay và làm thủ tục hải quan. Bạn nào sắp đi du lịch có thể lưu về ôn dần.',
      type: 'set-share',
      tags: ['travel', 'airport', 'speaking'],
      pinned: true,
      reactions: ['demo', 'admin'],
      comments: [
        {
          authorKey: 'demo',
          content: 'Bộ này rất hợp để luyện hội thoại sân bay. Mình sẽ thêm vào lịch ôn hôm nay.'
        },
        {
          authorKey: 'admin',
          content: 'Nội dung ổn. Lần sau bạn có thể thêm audio mẫu cho từng cụm từ nhé.'
        }
      ]
    },
    {
      key: 'memory-palace-tip',
      authorKey: 'demo',
      title: 'Tip nhớ lâu: đưa từ hay quên vào Memory Palace 3D',
      content:
        'Với những từ như curtain, drawer, mirror, mình gắn thẳng lên ảnh phòng ngủ. Khi ôn lại thì nhìn vị trí vật thể dễ nhớ hơn flashcard đơn thuần.',
      type: 'tip',
      tags: ['memory-palace', 'active-recall'],
      reactions: ['student', 'admin'],
      comments: [
        {
          authorKey: 'student',
          content: 'Mình thử với phòng bếp thấy nhớ từ fridge và sink nhanh hơn thật.'
        }
      ]
    },
    {
      key: 'speaking-room-interview',
      authorKey: 'admin',
      title: 'Tối nay mở phòng luyện nói chủ đề interview',
      content:
        'Chủ đề gồm giới thiệu bản thân, mô tả kinh nghiệm và trả lời câu hỏi về điểm mạnh. Ai muốn luyện speaking có thể tham gia.',
      type: 'speaking-room',
      tags: ['speaking', 'interview', 'community'],
      reactions: ['demo', 'student'],
      comments: [
        {
          authorKey: 'demo',
          content: 'Mình tham gia nhé. Phần trả lời câu hỏi điểm mạnh vẫn còn yếu.'
        },
        {
          authorKey: 'student',
          content: 'Có thể thêm accent UK cho nhân vật AI không ạ?'
        }
      ]
    },
    {
      key: 'ielts-writing-collocation-share',
      authorKey: 'maichi',
      linkedSetKey: 'ielts-writing-collocations',
      title: 'Mình chia sẻ bộ collocation IELTS Writing đang dùng',
      content:
        'Bộ này tập trung vào các cụm như significant impact, take measures, long-term benefit. Mình dùng để viết Task 2 ngắn mỗi tối.',
      type: 'set-share',
      tags: ['ielts', 'writing', 'collocation'],
      reactions: ['demo', 'student', 'teacher', 'khoa'],
      comments: [
        {
          authorKey: 'teacher',
          content: 'Rất hợp cho B1-B2. Bạn có thể thêm ví dụ theo từng topic như environment và education.'
        },
        {
          authorKey: 'khoa',
          content: 'Mình sẽ lưu lại để tập viết email báo cáo dự án cho tự nhiên hơn.'
        }
      ]
    },
    {
      key: 'client-meeting-progress',
      authorKey: 'khoa',
      linkedSetKey: 'client-meeting-phrases',
      title: '4 cụm mình dùng khi họp với khách hàng',
      content:
        'Hôm nay mình luyện walk through, scope, milestone và follow up. Khi nói trong meeting thấy câu gọn và chuyên nghiệp hơn.',
      type: 'milestone',
      tags: ['business', 'meeting', 'presentation'],
      reactions: ['demo', 'teacher', 'maichi', 'quanghuy'],
      comments: [
        {
          authorKey: 'demo',
          content: 'Cụm follow up rất hay gặp. Mình cũng hay quên cách dùng trong email.'
        },
        {
          authorKey: 'teacher',
          content: 'Bạn thử nói thêm: Let me walk you through the next milestone. Câu này rất thực tế.'
        }
      ]
    },
    {
      key: 'active-recall-streak',
      authorKey: 'quanghuy',
      linkedSetKey: 'active-recall-routine',
      title: 'Mẹo giữ streak: ôn ít nhưng đều',
      content:
        'Mình chia 20 từ ôn thành 2 lượt sáng và tối. Trước khi xem đáp án, mình cố retrieve từ trong 5 giây để tăng active recall.',
      type: 'tip',
      tags: ['active-recall', 'streak', 'review'],
      reactions: ['demo', 'student', 'teacher', 'thanhvy'],
      comments: [
        {
          authorKey: 'thanhvy',
          content: 'Mình sẽ thử cách 5 giây trước khi lật thẻ. Nghe đơn giản mà dễ duy trì.'
        }
      ]
    },
    {
      key: 'travel-small-talk-question',
      authorKey: 'thanhvy',
      linkedSetKey: 'travel-small-talk',
      title: 'Nên luyện câu hỏi nào khi bắt chuyện lúc đi du lịch?',
      content:
        'Mình muốn luyện small talk khi hỏi recommendation, local food và đường đi. Ai có câu mẫu ngắn, dễ nhớ cho A2 không?',
      type: 'question',
      tags: ['travel', 'small-talk', 'question'],
      reactions: ['student', 'maichi', 'teacher'],
      comments: [
        {
          authorKey: 'student',
          content: 'Bạn thử câu: Do you have any local food recommendations nearby?'
        },
        {
          authorKey: 'teacher',
          content: 'Câu ngắn cho A2: Is there a good cafe nearby? và What local food should I try?'
        }
      ]
    }
  ]
};

export const leaderboardSeed = [
  {
    userKey: 'maichi',
    period: 'weekly',
    periodKey: '2026-W28',
    rank: 1,
    xp: 1560,
    streakDays: 15,
    learnedWords: 96,
    reviewedWords: 244,
    speakingMinutes: 42,
    writingSubmissions: 8
  },
  {
    userKey: 'khoa',
    period: 'weekly',
    periodKey: '2026-W28',
    rank: 2,
    xp: 1420,
    streakDays: 11,
    learnedWords: 88,
    reviewedWords: 220,
    speakingMinutes: 58,
    writingSubmissions: 5
  },
  {
    userKey: 'student',
    period: 'weekly',
    periodKey: '2026-W28',
    rank: 3,
    xp: 1240,
    streakDays: 12,
    learnedWords: 86,
    reviewedWords: 210,
    speakingMinutes: 48,
    writingSubmissions: 5
  },
  {
    userKey: 'demo',
    period: 'weekly',
    periodKey: '2026-W28',
    rank: 4,
    xp: 1120,
    streakDays: 9,
    learnedWords: 74,
    reviewedWords: 196,
    speakingMinutes: 36,
    writingSubmissions: 4
  },
  {
    userKey: 'quanghuy',
    period: 'weekly',
    periodKey: '2026-W28',
    rank: 5,
    xp: 1040,
    streakDays: 10,
    learnedWords: 79,
    reviewedWords: 188,
    speakingMinutes: 44,
    writingSubmissions: 2
  },
  {
    userKey: 'teacher',
    period: 'weekly',
    periodKey: '2026-W28',
    rank: 6,
    xp: 990,
    streakDays: 18,
    learnedWords: 72,
    reviewedWords: 170,
    speakingMinutes: 34,
    writingSubmissions: 3
  },
  {
    userKey: 'admin',
    period: 'weekly',
    periodKey: '2026-W28',
    rank: 7,
    xp: 980,
    streakDays: 7,
    learnedWords: 62,
    reviewedWords: 180,
    speakingMinutes: 28,
    writingSubmissions: 3
  },
  {
    userKey: 'thanhvy',
    period: 'weekly',
    periodKey: '2026-W28',
    rank: 8,
    xp: 820,
    streakDays: 6,
    learnedWords: 48,
    reviewedWords: 132,
    speakingMinutes: 30,
    writingSubmissions: 1
  },
  {
    userKey: 'khoa',
    period: 'daily',
    periodKey: '2026-07-11',
    rank: 1,
    xp: 260,
    streakDays: 11,
    learnedWords: 18,
    reviewedWords: 34,
    speakingMinutes: 20,
    writingSubmissions: 1
  },
  {
    userKey: 'student',
    period: 'daily',
    periodKey: '2026-07-11',
    rank: 2,
    xp: 220,
    streakDays: 12,
    learnedWords: 14,
    reviewedWords: 31,
    speakingMinutes: 18,
    writingSubmissions: 1
  },
  {
    userKey: 'maichi',
    period: 'daily',
    periodKey: '2026-07-11',
    rank: 3,
    xp: 210,
    streakDays: 15,
    learnedWords: 12,
    reviewedWords: 32,
    speakingMinutes: 10,
    writingSubmissions: 2
  },
  {
    userKey: 'demo',
    period: 'daily',
    periodKey: '2026-07-11',
    rank: 4,
    xp: 180,
    streakDays: 9,
    learnedWords: 10,
    reviewedWords: 26,
    speakingMinutes: 12,
    writingSubmissions: 1
  },
  {
    userKey: 'quanghuy',
    period: 'daily',
    periodKey: '2026-07-11',
    rank: 5,
    xp: 165,
    streakDays: 10,
    learnedWords: 11,
    reviewedWords: 24,
    speakingMinutes: 15,
    writingSubmissions: 0
  },
  {
    userKey: 'admin',
    period: 'daily',
    periodKey: '2026-07-11',
    rank: 6,
    xp: 140,
    streakDays: 7,
    learnedWords: 8,
    reviewedWords: 19,
    speakingMinutes: 9,
    writingSubmissions: 0
  },
  {
    userKey: 'thanhvy',
    period: 'daily',
    periodKey: '2026-07-11',
    rank: 7,
    xp: 120,
    streakDays: 6,
    learnedWords: 7,
    reviewedWords: 16,
    speakingMinutes: 8,
    writingSubmissions: 0
  },
  {
    userKey: 'maichi',
    period: 'monthly',
    periodKey: '2026-07',
    rank: 1,
    xp: 4260,
    streakDays: 15,
    learnedWords: 286,
    reviewedWords: 880,
    speakingMinutes: 164,
    writingSubmissions: 24
  },
  {
    userKey: 'student',
    period: 'monthly',
    periodKey: '2026-07',
    rank: 2,
    xp: 3840,
    streakDays: 12,
    learnedWords: 260,
    reviewedWords: 820,
    speakingMinutes: 190,
    writingSubmissions: 18
  },
  {
    userKey: 'demo',
    period: 'monthly',
    periodKey: '2026-07',
    rank: 3,
    xp: 3320,
    streakDays: 9,
    learnedWords: 210,
    reviewedWords: 760,
    speakingMinutes: 150,
    writingSubmissions: 15
  },
  {
    userKey: 'khoa',
    period: 'monthly',
    periodKey: '2026-07',
    rank: 4,
    xp: 3180,
    streakDays: 11,
    learnedWords: 220,
    reviewedWords: 700,
    speakingMinutes: 210,
    writingSubmissions: 10
  },
  {
    userKey: 'quanghuy',
    period: 'monthly',
    periodKey: '2026-07',
    rank: 5,
    xp: 3040,
    streakDays: 10,
    learnedWords: 206,
    reviewedWords: 680,
    speakingMinutes: 178,
    writingSubmissions: 8
  },
  {
    userKey: 'admin',
    period: 'monthly',
    periodKey: '2026-07',
    rank: 6,
    xp: 2860,
    streakDays: 7,
    learnedWords: 180,
    reviewedWords: 700,
    speakingMinutes: 120,
    writingSubmissions: 12
  },
  {
    userKey: 'thanhvy',
    period: 'monthly',
    periodKey: '2026-07',
    rank: 7,
    xp: 2410,
    streakDays: 6,
    learnedWords: 158,
    reviewedWords: 520,
    speakingMinutes: 140,
    writingSubmissions: 5
  }
];

export const writingPromptSeed = [
  {
    key: 'work-email-customer',
    title: 'Email công việc cho khách hàng',
    description: 'Viết một email ngắn để xác nhận lịch họp với khách hàng và hỏi thêm tài liệu cần chuẩn bị.',
    type: 'work-email',
    level: 'intermediate',
    targetWords: 90,
    tags: ['business', 'email', 'customer'],
    sampleAnswer:
      'Dear Mr. Lee, I am writing to confirm our meeting at 10 a.m. tomorrow. Please let me know if there are any documents I should prepare in advance.'
  },
  {
    key: 'daily-journal-confidence',
    title: 'Nhật ký 5 câu về mục tiêu học tiếng Anh',
    description: 'Viết 5 câu về lý do bạn học tiếng Anh và tình huống bạn muốn giao tiếp tốt hơn.',
    type: 'daily-journal',
    level: 'beginner',
    targetWords: 60,
    tags: ['daily', 'confidence'],
    sampleAnswer:
      'I am learning English because I want to communicate with customers. I practice every day with flashcards and short conversations.'
  },
  {
    key: 'ielts-part1-hometown',
    title: 'IELTS Part 1 - Hometown',
    description: 'Trả lời câu hỏi: What do you like about your hometown?',
    type: 'ielts',
    level: 'intermediate',
    targetWords: 80,
    tags: ['ielts', 'speaking', 'hometown'],
    sampleAnswer:
      'I like my hometown because it is peaceful and people are friendly. There are also many small cafes where I can study.'
  },
  {
    key: 'picture-description-room',
    title: 'Mô tả một góc học tập',
    description: 'Nhìn một góc phòng học hoặc bàn làm việc và viết 6-8 câu mô tả đồ vật, vị trí và cảm xúc của bạn.',
    type: 'picture-description',
    level: 'beginner',
    targetWords: 70,
    tags: ['picture', 'room', 'memory-palace'],
    sampleAnswer:
      'There is a desk next to the window. I keep my notebook, laptop, and a small lamp on the desk because it helps me focus.'
  },
  {
    key: 'work-progress-update',
    title: 'Cập nhật tiến độ dự án',
    description: 'Viết một đoạn ngắn gửi team để cập nhật milestone, rủi ro và bước tiếp theo của dự án.',
    type: 'work-email',
    level: 'intermediate',
    targetWords: 100,
    tags: ['business', 'project', 'meeting'],
    sampleAnswer:
      'Hi team, we completed the first milestone today. The main risk is the testing schedule, so I will follow up with the QA team tomorrow.'
  }
];

export const writingSubmissionSeed = [
  {
    userKey: 'demo',
    promptKey: 'daily-journal-confidence',
    text: 'I want improve my English because I need talk with customer. I practice vocabulary every night.',
    score: 68,
    band: 'A2',
    feedback: {
      summaryVi: 'Bài viết rõ ý nhưng cần sửa cấu trúc động từ sau want và need.',
      grammarVi: 'Dùng want to improve và need to talk.',
      vocabularyVi: 'Trong ngữ cảnh công việc, communicate with customers tự nhiên hơn talk with customer.',
      nextSteps: ['Viết lại bài với 2 cấu trúc đã sửa.', 'Thêm một ví dụ cụ thể về khách hàng.'],
      corrections: [
        {
          original: 'want improve',
          suggestion: 'want to improve',
          reasonVi: 'Sau want cần dùng to + verb.'
        },
        {
          original: 'need talk with customer',
          suggestion: 'need to communicate with customers',
          reasonVi: 'Cụm này tự nhiên và đúng số nhiều hơn trong ngữ cảnh công việc.'
        }
      ]
    }
  },
  {
    userKey: 'student',
    promptKey: 'work-email-customer',
    text: 'Dear Anna, I confirm our meeting tomorrow morning. Please send me the report before the meeting.',
    score: 82,
    band: 'B1',
    feedback: {
      summaryVi: 'Email ngắn gọn và đúng mục đích. Có thể lịch sự hơn bằng cách thêm lời mở đầu và kết thư.',
      grammarVi: 'Câu ổn, chỉ cần thêm I would like to confirm để trang trọng hơn.',
      vocabularyVi: 'Dùng documents hoặc agenda nếu muốn hỏi tài liệu họp.',
      nextSteps: ['Thêm greeting và closing.', 'Thử viết lại cùng nội dung với giọng trang trọng hơn.'],
      corrections: [
        {
          original: 'I confirm our meeting',
          suggestion: 'I would like to confirm our meeting',
          reasonVi: 'Cách diễn đạt lịch sự hơn trong email công việc.'
        }
      ]
    }
  },
  {
    userKey: 'maichi',
    promptKey: 'ielts-part1-hometown',
    text: 'My hometown is not very big, but it is comfortable and friendly. I like the local food and the quiet streets. In the future, I want to introduce it to foreign friends.',
    score: 86,
    band: 'B2',
    feedback: {
      summaryVi: 'Bài viết mạch lạc, có ý mở rộng và dùng từ khá tự nhiên.',
      grammarVi: 'Ngữ pháp ổn. Có thể thêm linking words như moreover hoặc in addition.',
      vocabularyVi: 'Comfortable, friendly và local food phù hợp với chủ đề hometown.',
      nextSteps: ['Thêm một ví dụ cụ thể về địa điểm yêu thích.', 'Tập paraphrase friendly bằng welcoming hoặc hospitable.'],
      corrections: [
        {
          original: 'not very big',
          suggestion: 'relatively small',
          reasonVi: 'Cách diễn đạt học thuật và gọn hơn.'
        }
      ]
    }
  },
  {
    userKey: 'khoa',
    promptKey: 'work-progress-update',
    text: 'Hi team, we finished the login feature and started testing. The next milestone is dashboard integration. I will follow up with backend issues tomorrow morning.',
    score: 84,
    band: 'B1',
    feedback: {
      summaryVi: 'Cập nhật rõ tiến độ, milestone và bước tiếp theo.',
      grammarVi: 'Câu đúng, có thể thêm risk để đầy đủ hơn theo yêu cầu đề.',
      vocabularyVi: 'Milestone, integration và follow up rất hợp ngữ cảnh dự án.',
      nextSteps: ['Thêm một câu về rủi ro hiện tại.', 'Viết lại bằng giọng trang trọng hơn cho email khách hàng.'],
      corrections: [
        {
          original: 'backend issues',
          suggestion: 'backend-related issues',
          reasonVi: 'Cách diễn đạt rõ và tự nhiên hơn trong báo cáo.'
        }
      ]
    }
  }
];

export const speakingScenarioSeed = [
  {
    key: 'self-introduction',
    topicSlug: 'topic-039-truong-hoc',
    title: 'Giới thiệu bản thân',
    description: 'Luyện nói 1 phút về tên, công việc, sở thích và mục tiêu học tiếng Anh.',
    level: 'beginner',
    situation: 'Bạn gặp một người bạn mới trong lớp học tiếng Anh.',
    goals: ['Nói câu mở đầu tự nhiên', 'Dùng thì hiện tại đơn', 'Kết thúc bằng một mục tiêu học tập'],
    suggestedVocabulary: ['currently', 'improve', 'communicate', 'confidence'],
    tutor: {
      name: 'Emma',
      avatar: 'teacher',
      voiceId: 'emma',
      accent: 'US',
      gender: 'female'
    }
  },
  {
    key: 'job-interview',
    topicSlug: 'topic-054-nghe-nghiep',
    title: 'Phỏng vấn việc làm',
    description: 'Trả lời các câu hỏi phổ biến về kinh nghiệm, điểm mạnh và mục tiêu nghề nghiệp.',
    level: 'intermediate',
    situation: 'Bạn đang phỏng vấn cho một vị trí chăm sóc khách hàng.',
    goals: ['Trình bày kinh nghiệm ngắn gọn', 'Dùng cụm từ professional', 'Trả lời follow-up question'],
    suggestedVocabulary: ['experience', 'strength', 'deadline', 'teamwork'],
    tutor: {
      name: 'Oliver',
      avatar: 'consultant',
      voiceId: 'oliver',
      accent: 'UK',
      gender: 'male'
    }
  },
  {
    key: 'airport-checkin',
    topicSlug: 'topic-023-san-bay',
    title: 'Check-in tại sân bay',
    description: 'Luyện hỏi cổng bay, hành lý và thẻ lên máy bay.',
    level: 'beginner',
    situation: 'Bạn đang làm thủ tục check-in ở sân bay quốc tế.',
    goals: ['Hỏi thông tin lịch sự', 'Dùng May I và Could you', 'Xác nhận thông tin chuyến bay'],
    suggestedVocabulary: ['boarding pass', 'departure gate', 'luggage', 'customs'],
    tutor: {
      name: 'Andrew',
      avatar: 'agent',
      voiceId: 'andrew',
      accent: 'US',
      gender: 'male'
    }
  },
  {
    key: 'client-progress-meeting',
    topicSlug: 'topic-054-nghe-nghiep',
    title: 'Báo cáo tiến độ với khách hàng',
    description: 'Luyện trình bày milestone, scope và bước tiếp theo trong một cuộc họp ngắn.',
    level: 'intermediate',
    situation: 'Bạn đang cập nhật tiến độ dự án cho khách hàng qua cuộc gọi video.',
    goals: ['Mở đầu cuộc họp tự nhiên', 'Trình bày tiến độ rõ ràng', 'Dùng follow-up để chốt việc tiếp theo'],
    suggestedVocabulary: ['walk through', 'scope', 'milestone', 'follow up'],
    tutor: {
      name: 'Sophia',
      avatar: 'manager',
      voiceId: 'sophia',
      accent: 'US',
      gender: 'female'
    }
  },
  {
    key: 'travel-recommendation',
    topicSlug: 'topic-022-du-lich',
    title: 'Hỏi gợi ý khi đi du lịch',
    description: 'Luyện hỏi địa điểm gần đây, món ăn địa phương và lời gợi ý từ người bản xứ.',
    level: 'beginner',
    situation: 'Bạn đang hỏi lễ tân khách sạn về quán ăn và điểm tham quan gần đó.',
    goals: ['Hỏi recommendation lịch sự', 'Dùng nearby đúng ngữ cảnh', 'Cảm ơn và xác nhận lại thông tin'],
    suggestedVocabulary: ['recommendation', 'local food', 'nearby', 'souvenir'],
    tutor: {
      name: 'Mia',
      avatar: 'traveler',
      voiceId: 'mia',
      accent: 'US',
      gender: 'female'
    }
  }
];

export const speakingSessionSeed = [
  {
    userKey: 'demo',
    scenarioKey: 'self-introduction',
    status: 'active',
    messages: [
      {
        role: 'ai',
        text: 'Hi, I am Emma. Let us practice a natural self-introduction.'
      },
      {
        role: 'user',
        text: 'Hi Emma, I am learning English to communicate at work.'
      },
      {
        role: 'ai',
        text: 'Good. Try adding your current job and one learning goal.',
        feedbackVi: 'Câu rõ ràng. Hãy thêm công việc hiện tại và một mục tiêu cụ thể.'
      }
    ],
    metrics: {
      pronunciation: 82,
      grammar: 78,
      fluency: 74,
      confidence: 76,
      durationSec: 180
    }
  },
  {
    userKey: 'student',
    scenarioKey: 'airport-checkin',
    status: 'completed',
    messages: [
      {
        role: 'ai',
        text: 'Good morning. May I see your passport and boarding pass?'
      },
      {
        role: 'user',
        text: 'Yes, here is my passport and boarding pass.'
      },
      {
        role: 'ai',
        text: 'Great. Your departure gate is B12. Please check your luggage here.',
        feedbackVi: 'Bạn phản hồi rõ. Hãy luyện thêm câu hỏi: Could you tell me where gate B12 is?'
      }
    ],
    metrics: {
      pronunciation: 84,
      grammar: 81,
      fluency: 79,
      confidence: 83,
      durationSec: 240
    }
  },
  {
    userKey: 'khoa',
    scenarioKey: 'client-progress-meeting',
    status: 'completed',
    messages: [
      {
        role: 'ai',
        text: 'Hi Khoa, could you walk me through the current project status?'
      },
      {
        role: 'user',
        text: 'Sure. We completed the first milestone and the current scope is still stable.'
      },
      {
        role: 'ai',
        text: 'Nice update. Try adding one risk and one follow-up action.',
        feedbackVi: 'Câu dùng milestone và scope tốt. Bổ sung rủi ro và hành động tiếp theo sẽ chuyên nghiệp hơn.'
      }
    ],
    metrics: {
      pronunciation: 86,
      grammar: 84,
      fluency: 82,
      confidence: 80,
      durationSec: 310
    }
  },
  {
    userKey: 'thanhvy',
    scenarioKey: 'travel-recommendation',
    status: 'active',
    messages: [
      {
        role: 'ai',
        text: 'Hello! How can I help you today?'
      },
      {
        role: 'user',
        text: 'Do you have any local food recommendations nearby?'
      },
      {
        role: 'ai',
        text: 'Yes. There is a small restaurant two minutes from here. It is famous for noodle soup.',
        feedbackVi: 'Câu hỏi rất tự nhiên cho tình huống du lịch. Bạn có thể hỏi thêm về giá hoặc đường đi.'
      }
    ],
    metrics: {
      pronunciation: 78,
      grammar: 80,
      fluency: 75,
      confidence: 77,
      durationSec: 190
    }
  },
  {
    userKey: 'maichi',
    scenarioKey: 'job-interview',
    status: 'completed',
    messages: [
      {
        role: 'ai',
        text: 'Can you tell me about one strength that helps you work with deadlines?'
      },
      {
        role: 'user',
        text: 'My strength is planning. I break tasks into small steps and check progress every day.'
      },
      {
        role: 'ai',
        text: 'Strong answer. Add a concrete example to make it more convincing.',
        feedbackVi: 'Câu trả lời rõ và đúng trọng tâm. Thêm ví dụ thật sẽ thuyết phục hơn.'
      }
    ],
    metrics: {
      pronunciation: 88,
      grammar: 87,
      fluency: 84,
      confidence: 82,
      durationSec: 275
    }
  }
];

export const conversationSessionSeed = [
  {
    userKey: 'demo',
    title: 'Natural self-introduction',
    persona: {
      name: 'Emma',
      role: 'AI English tutor',
      avatar: 'teacher',
      voiceId: 'emma'
    },
    messages: [
      {
        role: 'ai',
        text: 'Hi! I am Emma. Let us practice a natural self-introduction.'
      },
      {
        role: 'user',
        text: 'Hi Emma, I want to improve my speaking confidence.'
      },
      {
        role: 'ai',
        text: 'Great. You can say: I am currently learning English to communicate better at work.',
        feedbackVi: 'Câu mẫu dùng currently và communicate better nghe tự nhiên hơn.'
      }
    ],
    metrics: {
      pronunciation: 82,
      grammar: 78,
      fluency: 74
    }
  },
  {
    userKey: 'student',
    title: 'Airport check-in practice',
    purpose: 'Luyện hội thoại sân bay ngắn cho chuyến du lịch đầu tiên.',
    persona: {
      name: 'Andrew',
      role: 'Airport check-in agent',
      avatar: 'agent',
      voiceId: 'andrew'
    },
    messages: [
      {
        role: 'ai',
        text: 'Good morning. Where are you flying today?'
      },
      {
        role: 'user',
        text: 'I am flying to Singapore today.'
      },
      {
        role: 'ai',
        text: 'Great. Do you have any luggage to check in?',
        feedbackVi: 'Bạn trả lời đúng thì hiện tại tiếp diễn. Hãy luyện thêm luggage và boarding pass.'
      }
    ],
    metrics: {
      pronunciation: 83,
      grammar: 82,
      fluency: 79
    }
  },
  {
    userKey: 'khoa',
    title: 'Client meeting follow-up',
    purpose: 'Luyện nói sau cuộc họp khách hàng và chốt hành động tiếp theo.',
    persona: {
      name: 'Sophia',
      role: 'Project client',
      avatar: 'manager',
      voiceId: 'sophia'
    },
    messages: [
      {
        role: 'ai',
        text: 'Thanks for the update. What is the next milestone?'
      },
      {
        role: 'user',
        text: 'The next milestone is dashboard integration, and I will follow up with the backend team.'
      },
      {
        role: 'ai',
        text: 'Clear and professional. You can add a timeline: by Friday or early next week.',
        feedbackVi: 'Câu rõ ý. Thêm mốc thời gian sẽ giúp câu trả lời cụ thể hơn.'
      }
    ],
    metrics: {
      pronunciation: 86,
      grammar: 85,
      fluency: 83
    }
  },
  {
    userKey: 'maichi',
    title: 'IELTS idea expansion',
    purpose: 'Luyện mở rộng ý và dùng collocation trong câu trả lời IELTS.',
    persona: {
      name: 'Oliver',
      role: 'IELTS speaking examiner',
      avatar: 'consultant',
      voiceId: 'oliver'
    },
    messages: [
      {
        role: 'ai',
        text: 'What is one benefit of reading every day?'
      },
      {
        role: 'user',
        text: 'Reading has a significant impact on vocabulary and brings long-term benefits.'
      },
      {
        role: 'ai',
        text: 'Good collocations. Now support your answer with a personal example.',
        feedbackVi: 'Bạn dùng significant impact và long-term benefits đúng ngữ cảnh.'
      }
    ],
    metrics: {
      pronunciation: 88,
      grammar: 87,
      fluency: 85
    }
  },
  {
    userKey: 'thanhvy',
    title: 'Travel small talk',
    purpose: 'Luyện hỏi gợi ý ăn uống và địa điểm gần khách sạn.',
    persona: {
      name: 'Mia',
      role: 'Hotel receptionist',
      avatar: 'traveler',
      voiceId: 'mia'
    },
    messages: [
      {
        role: 'ai',
        text: 'Welcome to the hotel. Do you need any recommendations?'
      },
      {
        role: 'user',
        text: 'Yes, is there a good cafe nearby?'
      },
      {
        role: 'ai',
        text: 'Yes, there is one around the corner. It has great local coffee.',
        feedbackVi: 'Câu hỏi ngắn, đúng và rất dùng được khi đi du lịch.'
      }
    ],
    metrics: {
      pronunciation: 79,
      grammar: 81,
      fluency: 76
    }
  }
];


