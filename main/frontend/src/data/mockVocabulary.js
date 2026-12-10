import oxfordVocabulary from './oxford-vietnamese-vocabulary.json';

export const topics = oxfordVocabulary.topics;

export const vocabulary = oxfordVocabulary.entries.reduce((groups, entry) => {
  const word = {
    ...entry,
    topicId: entry.topicId,
    source: 'system'
  };

  if (!groups[entry.topicId]) {
    groups[entry.topicId] = [];
  }

  groups[entry.topicId].push(word);
  return groups;
}, {});

export const allWords = oxfordVocabulary.entries.map((entry) => ({
  ...entry,
  source: 'system'
}));

export const oxfordSource = oxfordVocabulary.source;

/*
export const topics = [
  {
    id: 'family',
    name: 'Family',
    nameVi: 'Gia đình',
    icon: '👨‍👩‍👧',
    color: 'emerald',
    description: 'Thành viên và mối quan hệ trong gia đình.'
  },
  {
    id: 'school',
    name: 'School',
    nameVi: 'Trường học',
    icon: '🎒',
    color: 'indigo',
    description: 'Đồ vật, vai trò và hoạt động trong lớp học.'
  },
  {
    id: 'animals',
    name: 'Animals',
    nameVi: 'Động vật',
    icon: '🐾',
    color: 'rose',
    description: 'Các loài vật quen thuộc trong đời sống.'
  },
  {
    id: 'work',
    name: 'Work',
    nameVi: 'Công việc',
    icon: '💼',
    color: 'amber',
    description: 'Từ vựng văn phòng và nghề nghiệp.'
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    nameVi: 'Nhà bếp',
    icon: '🍳',
    color: 'sky',
    description: 'Dụng cụ và hoạt động trong nhà bếp.'
  },
  {
    id: 'bedroom',
    name: 'Bedroom',
    nameVi: 'Phòng ngủ',
    icon: '🛏️',
    color: 'violet',
    description: 'Đồ vật trong phòng ngủ và góc học tập.'
  }
];

export const vocabulary = {
  family: [
    {
      id: 'mother',
      word: 'Mother',
      ipa: '/ˈmʌðər/',
      meaningVi: 'Mẹ',
      example: 'My mother cooks dinner.',
      partOfSpeech: 'noun',
      image: '👩'
    },
    {
      id: 'father',
      word: 'Father',
      ipa: '/ˈfɑːðər/',
      meaningVi: 'Bố',
      example: 'My father drives to work.',
      partOfSpeech: 'noun',
      image: '👨'
    },
    {
      id: 'sister',
      word: 'Sister',
      ipa: '/ˈsɪstər/',
      meaningVi: 'Chị/em gái',
      example: 'My sister likes music.',
      partOfSpeech: 'noun',
      image: '👧'
    },
    {
      id: 'brother',
      word: 'Brother',
      ipa: '/ˈbrʌðər/',
      meaningVi: 'Anh/em trai',
      example: 'My brother plays football.',
      partOfSpeech: 'noun',
      image: '👦'
    }
  ],
  school: [
    {
      id: 'teacher',
      word: 'Teacher',
      ipa: '/ˈtiːtʃər/',
      meaningVi: 'Giáo viên',
      example: 'The teacher writes on the board.',
      partOfSpeech: 'noun',
      image: '👩‍🏫'
    },
    {
      id: 'student',
      word: 'Student',
      ipa: '/ˈstuːdnt/',
      meaningVi: 'Học sinh',
      example: 'The student reads a book.',
      partOfSpeech: 'noun',
      image: '🧑‍🎓'
    },
    {
      id: 'book',
      word: 'Book',
      ipa: '/bʊk/',
      meaningVi: 'Quyển sách',
      example: 'I open my book.',
      partOfSpeech: 'noun',
      image: '📘'
    },
    {
      id: 'pencil',
      word: 'Pencil',
      ipa: '/ˈpensl/',
      meaningVi: 'Bút chì',
      example: 'She uses a pencil.',
      partOfSpeech: 'noun',
      image: '✏️'
    }
  ],
  animals: [
    {
      id: 'cat',
      word: 'Cat',
      ipa: '/kæt/',
      meaningVi: 'Con mèo',
      example: 'The cat sleeps on the sofa.',
      partOfSpeech: 'noun',
      image: '🐱'
    },
    {
      id: 'dog',
      word: 'Dog',
      ipa: '/dɒɡ/',
      meaningVi: 'Con chó',
      example: 'The dog runs in the park.',
      partOfSpeech: 'noun',
      image: '🐶'
    },
    {
      id: 'bird',
      word: 'Bird',
      ipa: '/bɜːrd/',
      meaningVi: 'Con chim',
      example: 'A bird sings in the tree.',
      partOfSpeech: 'noun',
      image: '🐦'
    },
    {
      id: 'fish',
      word: 'Fish',
      ipa: '/fɪʃ/',
      meaningVi: 'Con cá',
      example: 'The fish swims fast.',
      partOfSpeech: 'noun',
      image: '🐟'
    }
  ],
  work: [
    {
      id: 'office',
      word: 'Office',
      ipa: '/ˈɒfɪs/',
      meaningVi: 'Văn phòng',
      example: 'I work in an office.',
      partOfSpeech: 'noun',
      image: '🏢'
    },
    {
      id: 'meeting',
      word: 'Meeting',
      ipa: '/ˈmiːtɪŋ/',
      meaningVi: 'Cuộc họp',
      example: 'We have a meeting at nine.',
      partOfSpeech: 'noun',
      image: '📅'
    },
    {
      id: 'task',
      word: 'Task',
      ipa: '/tæsk/',
      meaningVi: 'Nhiệm vụ',
      example: 'This task is important.',
      partOfSpeech: 'noun',
      image: '✅'
    },
    {
      id: 'report',
      word: 'Report',
      ipa: '/rɪˈpɔːrt/',
      meaningVi: 'Báo cáo',
      example: 'She writes a report.',
      partOfSpeech: 'noun',
      image: '📄'
    }
  ],
  kitchen: [
    {
      id: 'plate',
      word: 'Plate',
      ipa: '/pleɪt/',
      meaningVi: 'Cái đĩa',
      example: 'Put the rice on the plate.',
      partOfSpeech: 'noun',
      image: '🍽️'
    },
    {
      id: 'spoon',
      word: 'Spoon',
      ipa: '/spuːn/',
      meaningVi: 'Cái thìa',
      example: 'I eat soup with a spoon.',
      partOfSpeech: 'noun',
      image: '🥄'
    },
    {
      id: 'pan',
      word: 'Pan',
      ipa: '/pæn/',
      meaningVi: 'Cái chảo',
      example: 'The pan is hot.',
      partOfSpeech: 'noun',
      image: '🍳'
    },
    {
      id: 'cup',
      word: 'Cup',
      ipa: '/kʌp/',
      meaningVi: 'Cái cốc',
      example: 'This cup is full of tea.',
      partOfSpeech: 'noun',
      image: '☕'
    }
  ],
  bedroom: [
    {
      id: 'bed',
      word: 'Bed',
      ipa: '/bed/',
      meaningVi: 'Cái giường',
      example: 'I sleep in my bed.',
      partOfSpeech: 'noun',
      image: '🛏️',
      x: 22,
      y: 66
    },
    {
      id: 'chair',
      word: 'Chair',
      ipa: '/tʃeə(r)/',
      meaningVi: 'Cái ghế',
      example: 'I sit on the chair.',
      partOfSpeech: 'noun',
      image: '🪑',
      x: 55,
      y: 68
    },
    {
      id: 'desk',
      word: 'Desk',
      ipa: '/desk/',
      meaningVi: 'Bàn học',
      example: 'My laptop is on the desk.',
      partOfSpeech: 'noun',
      image: '🧑‍💻',
      x: 70,
      y: 60
    },
    {
      id: 'door',
      word: 'Door',
      ipa: '/dɔːr/',
      meaningVi: 'Cánh cửa',
      example: 'Please close the door.',
      partOfSpeech: 'noun',
      image: '🚪',
      x: 12,
      y: 42
    },
    {
      id: 'window',
      word: 'Window',
      ipa: '/ˈwɪndoʊ/',
      meaningVi: 'Cửa sổ',
      example: 'The window is open.',
      partOfSpeech: 'noun',
      image: '🪟',
      x: 72,
      y: 28
    },
    {
      id: 'laptop',
      word: 'Laptop',
      ipa: '/ˈlæptɒp/',
      meaningVi: 'Máy tính xách tay',
      example: 'I use a laptop to study.',
      partOfSpeech: 'noun',
      image: '💻',
      x: 75,
      y: 54
    }
  ]
};

export const allWords = Object.values(vocabulary).flat();
*/
