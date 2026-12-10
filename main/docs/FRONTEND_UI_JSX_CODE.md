# FRONTEND UI JSX CODE

File này được tạo để gửi cho AI chuyên UI. Nội dung bên dưới là code JSX hiện có của dự án, gom theo từng file. Không tự ý đổi id/className/prop quan trọng nếu chưa kiểm tra CSS và logic liên quan.

## frontend/src/app/App.jsx

```jsx
import { useMemo, useState } from 'react';
import { AppSidebar } from '../components/AppSidebar.jsx';
import { AppTopNav } from '../components/AppTopNav.jsx';
import { allWords, topics, vocabulary } from '../data/mockVocabulary.js';
import { AuthProvider } from '../features/auth/AuthContext.jsx';
import { AuthModal } from '../features/auth/AuthModal.jsx';
import { GuestGate } from '../features/auth/GuestGate.jsx';
import { SettingsProvider } from '../features/settings/SettingsContext.jsx';
import { AiCoachProactivePage } from '../pages/coach/AiCoachProactivePage.jsx';
import { AiConversationSpeechPage } from '../pages/conversation/AiConversationSpeechPage.jsx';
import { CommunitySocialPage } from '../pages/community/CommunitySocialPage.jsx';
import { DashboardPage } from '../pages/dashboard/DashboardPage.jsx';
import { ExplorePage } from '../pages/explore/ExplorePage.jsx';
import { MemoryPalaceModePage } from '../pages/memory-palace/MemoryPalaceModePage.jsx';
import { ReviewPage } from '../pages/review/ReviewPage.jsx';
import { MySetsPage } from '../pages/sets/MySetsPage.jsx';
import { SpeakingPracticeVoicePage } from '../pages/speaking/SpeakingPracticeVoicePage.jsx';
import { StudyFocusPage } from '../pages/study/StudyFocusPage.jsx';
import { WritingPracticeLivePage } from '../pages/writing/WritingPracticeLivePage.jsx';
import { scheduleNextReview } from '../utils/srs.js';

const initialRatings = ['easy', 'normal', 'hard', 'forgot', 'normal', 'easy', 'hard', 'normal', 'easy', 'forgot'];

const initialCustomSets = [
  {
    id: 'my-set-business',
    title: 'Business hay quÃªn',
    description: 'Bá»™ tá»« cÃ¡ nhÃ¢n Ä‘á»ƒ luyá»‡n nhá»¯ng tá»« cÃ´ng viá»‡c dá»… quÃªn.',
    visibility: 'private',
    words: [
      {
        id: 'my-set-business-revenue',
        topicId: 'my-set-business',
        word: 'Revenue',
        ipa: '/ËˆrevÉ™njuË/',
        meaningVi: 'Doanh thu',
        example: 'The company increased its revenue.',
        partOfSpeech: 'noun',
        image: 'ðŸ’¼',
        source: 'user'
      },
      {
        id: 'my-set-business-deadline',
        topicId: 'my-set-business',
        word: 'Deadline',
        ipa: '/ËˆdedlaÉªn/',
        meaningVi: 'Háº¡n chÃ³t',
        example: 'The deadline is Friday.',
        partOfSpeech: 'noun',
        image: 'â±ï¸',
        source: 'user'
      }
    ]
  }
];

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/Ä‘/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createInitialCards() {
  const now = Date.now();
  return Object.fromEntries(
    allWords.slice(0, 10).map((word, index) => [
      word.id,
      {
        wordId: word.id,
        repetitions: index % 3,
        interval: index + 1,
        easeFactor: 2.4,
        lastRating: initialRatings[index],
        dueAt: new Date(now + (index < 5 ? -1 : index + 1) * 24 * 60 * 60 * 1000).toISOString()
      }
    ])
  );
}

function App() {
  const [view, setView] = useState('dashboard');
  const [selectedTopicId, setSelectedTopicId] = useState('topic-007-phong-ngu');
  const [favorites, setFavorites] = useState(['topic-007-phong-ngu-bed', 'topic-007-phong-ngu-mirror']);
  const [reviewCards, setReviewCards] = useState(createInitialCards);
  const [customSets, setCustomSets] = useState(initialCustomSets);
  const [activeSetId, setActiveSetId] = useState(initialCustomSets[0].id);

  const customTopics = useMemo(
    () =>
      customSets.map((set, index) => ({
        id: set.id,
        name: set.title,
        nameVi: set.visibility === 'public' ? 'Bá»™ tá»« cÃ´ng khai' : 'Bá»™ tá»« cÃ¡ nhÃ¢n',
        icon: 'ðŸ—‚ï¸',
        color: ['emerald', 'indigo', 'rose', 'amber', 'sky', 'violet'][index % 6],
        description: set.description,
        source: 'user',
        order: 1000 + index
      })),
    [customSets]
  );

  const customVocabulary = useMemo(() => {
    return Object.fromEntries(customSets.map((set) => [set.id, set.words]));
  }, [customSets]);

  const studyTopics = useMemo(() => [...topics, ...customTopics], [customTopics]);
  const studyVocabulary = useMemo(() => ({ ...vocabulary, ...customVocabulary }), [customVocabulary]);
  const customWords = useMemo(() => customSets.flatMap((set) => set.words), [customSets]);
  const allStudyWords = useMemo(() => [...allWords, ...customWords], [customWords]);

  const wordById = useMemo(() => Object.fromEntries(allStudyWords.map((word) => [word.id, word])), [allStudyWords]);

  const wordTopicById = useMemo(() => {
    const entries = [];
    Object.entries(studyVocabulary).forEach(([topicId, words]) => {
      words.forEach((word) => entries.push([word.id, topicId]));
    });
    return Object.fromEntries(entries);
  }, [studyVocabulary]);

  const stats = useMemo(() => {
    const cards = Object.values(reviewCards);
    const learnedWords = cards.length;
    const dueToday = cards.filter((card) => new Date(card.dueAt) <= new Date()).length;
    const remembered = cards.filter((card) => ['normal', 'easy'].includes(card.lastRating)).length;
    const accuracy = learnedWords ? Math.round((remembered / learnedWords) * 100) : 0;
    const weakMap = new Map();

    cards
      .filter((card) => ['forgot', 'hard'].includes(card.lastRating))
      .forEach((card) => {
        const topic = studyTopics.find((item) => item.id === wordTopicById[card.wordId]);
        if (!topic) {
          return;
        }

        weakMap.set(topic.id, {
          name: topic.name,
          nameVi: topic.nameVi,
          count: (weakMap.get(topic.id)?.count || 0) + 1
        });
      });

    return {
      learnedWords,
      dueToday,
      accuracy,
      totalWords: allStudyWords.length,
      weakTopics: [...weakMap.values()].sort((a, b) => b.count - a.count)
    };
  }, [allStudyWords.length, reviewCards, studyTopics, wordTopicById]);

  const dueWords = useMemo(() => {
    return Object.values(reviewCards)
      .filter((card) => new Date(card.dueAt) <= new Date())
      .map((card) => wordById[card.wordId])
      .filter(Boolean);
  }, [reviewCards, wordById]);

  const upcomingCards = useMemo(() => {
    return Object.values(reviewCards).sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
  }, [reviewCards]);

  const toggleFavorite = (wordId) => {
    setFavorites((current) => (current.includes(wordId) ? current.filter((id) => id !== wordId) : [...current, wordId]));
  };

  const rateWord = (word, rating) => {
    setReviewCards((current) => {
      const existing = current[word.id] || {
        wordId: word.id,
        repetitions: 0,
        interval: 0,
        easeFactor: 2.5,
        dueAt: new Date().toISOString()
      };

      return {
        ...current,
        [word.id]: scheduleNextReview(existing, rating)
      };
    });
  };

  const createCustomSet = (form) => {
    const baseId = `my-set-${slugify(form.title) || Date.now()}`;
    const id = customSets.some((set) => set.id === baseId) ? `${baseId}-${Date.now()}` : baseId;
    const nextSet = {
      id,
      title: form.title.trim(),
      description: form.description.trim(),
      visibility: form.visibility,
      words: []
    };

    setCustomSets((current) => [...current, nextSet]);
    setActiveSetId(id);
    setSelectedTopicId(id);
  };

  const addWordToCustomSet = (setId, form) => {
    const wordSlug = slugify(form.word) || Date.now();
    const id = `${setId}-${wordSlug}-${Date.now()}`;
    const nextWord = {
      id,
      topicId: setId,
      word: form.word.trim(),
      ipa: form.ipa.trim(),
      meaningVi: form.meaningVi.trim(),
      example: form.example.trim(),
      partOfSpeech: form.partOfSpeech.trim(),
      image: form.image.trim() || 'ðŸ”¤',
      source: 'user'
    };

    setCustomSets((current) =>
      current.map((set) => (set.id === setId ? { ...set, words: [...set.words, nextWord] } : set))
    );
  };

  const pageProps = {
    stats,
    topics: studyTopics,
    vocabulary: studyVocabulary,
    selectedTopicId,
    setSelectedTopicId,
    favorites,
    onToggleFavorite: toggleFavorite,
    onRateWord: rateWord,
    setView
  };

  return (
    <SettingsProvider>
      <AuthProvider>
        <div className="app-shell text-zinc-900 dark:text-zinc-100">
      <AppTopNav view={view} setView={setView} />
      <div className="lg:flex">
        <AppSidebar view={view} setView={setView} stats={stats} />
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
          <GuestGate view={view}>
          {view === 'dashboard' && (
            <DashboardPage
              {...pageProps}
              onSelectTopic={(topicId) => {
                setSelectedTopicId(topicId);
              }}
            />
          )}
          {view === 'study' && <StudyFocusPage {...pageProps} />}
          {view === 'explore' && (
            <ExplorePage
              topics={studyTopics}
              vocabulary={studyVocabulary}
              setView={setView}
              setSelectedTopicId={setSelectedTopicId}
            />
          )}
          {view === 'sets' && (
            <MySetsPage
              customSets={customSets}
              activeSetId={activeSetId}
              setActiveSetId={(setId) => {
                setActiveSetId(setId);
                setSelectedTopicId(setId);
              }}
              onCreateSet={createCustomSet}
              onAddWord={addWordToCustomSet}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onRateWord={rateWord}
            />
          )}
          {view === 'community' && <CommunitySocialPage />}
          {view === 'writing' && <WritingPracticeLivePage />}
          {view === 'speaking' && <SpeakingPracticeVoicePage />}
          {view === 'conversation' && <AiConversationSpeechPage />}
          {view === 'review' && (
            <ReviewPage dueWords={dueWords} upcomingCards={upcomingCards} wordById={wordById} onRateWord={rateWord} />
          )}
          {view === 'palace' && <MemoryPalaceModePage topics={studyTopics} vocabulary={studyVocabulary} />}
          {view === 'coach' && <AiCoachProactivePage stats={stats} setView={setView} />}
          </GuestGate>
        </main>
      </div>
      <AuthModal />
    </div>
      </AuthProvider>
    </SettingsProvider>
  );
}

export default App;
```

## frontend/src/components/AppSidebar.jsx

```jsx
import {
  Bot,
  Brain,
  CalendarCheck,
  Camera,
  Compass,
  FolderPlus,
  LayoutDashboard,
  LibraryBig,
  MessageSquareText,
  Mic2,
  PenLine,
  UsersRound
} from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { useSettings } from '../features/settings/SettingsContext.jsx';

const groupConfig = [
  {
    labelKey: 'sidebar.vocabulary',
    items: [
      { id: 'dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
      { id: 'sets', labelKey: 'nav.sets', icon: FolderPlus },
      { id: 'explore', labelKey: 'nav.explore', icon: Compass },
      { id: 'review', labelKey: 'nav.review', icon: CalendarCheck }
    ]
  },
  {
    labelKey: 'sidebar.practice',
    items: [
      { id: 'study', labelKey: 'nav.study', icon: LibraryBig },
      { id: 'writing', labelKey: 'nav.writing', icon: PenLine },
      { id: 'speaking', labelKey: 'nav.speaking', icon: Mic2 },
      { id: 'conversation', labelKey: 'nav.conversation', icon: MessageSquareText },
      { id: 'palace', labelKey: 'nav.palace', icon: Camera }
    ]
  },
  {
    labelKey: 'sidebar.community',
    items: [{ id: 'community', labelKey: 'nav.community', icon: UsersRound }]
  },
  {
    labelKey: 'sidebar.ai',
    items: [{ id: 'coach', labelKey: 'nav.coach', icon: Brain }]
  }
];

export function AppSidebar({ view, setView, stats }) {
  const { user, isAuthenticated } = useAuth();
  const { t } = useSettings();

  return (
    <aside className="border-b border-zinc-200/80 bg-white/75 px-4 py-4 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/75 lg:sticky lg:top-16 lg:min-h-[calc(100vh-4rem)] lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-5">
      <div className="glass-panel rounded-lg p-4 dark:bg-zinc-900/70">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-orange-100 to-sky-100 text-lg font-black text-sky-800">
            {(user?.name || 'G').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-zinc-950 dark:text-white">{isAuthenticated ? user.name : t('common.guestLearner')}</p>
            <p className="truncate text-xs font-semibold text-zinc-500">{isAuthenticated ? user.email : t('common.loginToSave')}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-emerald-50 px-2 py-2">
            <p className="text-lg font-black text-emerald-700">12</p>
            <p className="text-[10px] font-bold uppercase text-emerald-700">{t('common.streak')}</p>
          </div>
          <div className="rounded-lg bg-sky-50 px-2 py-2">
            <p className="text-lg font-black text-sky-700">{stats?.accuracy || 0}%</p>
            <p className="text-[10px] font-bold uppercase text-sky-700">{t('common.correct')}</p>
          </div>
          <div className="rounded-lg bg-amber-50 px-2 py-2">
            <p className="text-lg font-black text-amber-700">{stats?.weakTopics?.length || 0}</p>
            <p className="text-[10px] font-bold uppercase text-amber-700">{t('common.weak')}</p>
          </div>
        </div>
      </div>

      <nav className="mt-4 flex gap-3 overflow-x-auto pb-1 lg:block lg:space-y-5 lg:overflow-visible lg:pb-0">
        {groupConfig.map((group) => (
          <div key={group.labelKey} className="min-w-52 shrink-0 lg:min-w-0">
            <p className="mb-2 px-2 text-xs font-black uppercase tracking-wide text-zinc-400">{t(group.labelKey)}</p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`group flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-bold transition ${
                      active ? 'bg-sky-50 text-sky-700 shadow-sm ring-1 ring-sky-100' : 'text-zinc-600 hover:bg-white hover:text-zinc-950 hover:shadow-sm dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    <span className={`grid h-8 w-8 place-items-center rounded-lg transition ${active ? 'bg-sky-100 text-sky-700' : 'bg-zinc-100 text-zinc-500 group-hover:bg-emerald-50 group-hover:text-emerald-700 dark:bg-zinc-800'}`}>
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <span>{t(item.labelKey)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-6 hidden rounded-lg border border-emerald-100 bg-emerald-50 p-4 lg:block">
        <div className="flex items-center gap-2 text-emerald-700">
          <Bot size={18} aria-hidden="true" />
          <p className="text-sm font-black">{t('sidebar.coachTitle')}</p>
        </div>
        <p className="mt-2 text-xs font-semibold leading-5 text-emerald-800/80">
          {t('sidebar.coachText', { count: stats?.dueToday || 20 })}
        </p>
      </div>
    </aside>
  );
}
```

## frontend/src/components/AppTopNav.jsx

```jsx
import { Bell, Languages, Moon, Search, Sparkles, SunMedium } from 'lucide-react';
import { ProfileMenu } from '../features/auth/ProfileMenu.jsx';
import { useSettings } from '../features/settings/SettingsContext.jsx';

const topLinks = ['dashboard', 'sets', 'community', 'explore', 'review'];

export function AppTopNav({ view, setView }) {
  const { theme, language, t, toggleTheme, toggleLanguage } = useSettings();

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/85 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/85">
      <div className="mx-auto flex min-h-16 max-w-[1500px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={() => setView('dashboard')} className="flex shrink-0 items-center gap-2 rounded-lg px-1 py-1">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-amber-300 via-sky-300 to-emerald-400 text-xl shadow-soft">
            VA
          </span>
          <span className="text-xl font-black text-sky-600">
            Vocab<span className="text-amber-500">AI</span>
          </span>
        </button>

        <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {topLinks.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={`rounded-lg px-3 py-2 text-sm font-bold transition ${
                view === id ? 'bg-emerald-50 text-emerald-700' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white'
              }`}
            >
              {t(`nav.${id}`)}
            </button>
          ))}
        </nav>

        <div className="ml-auto hidden min-w-56 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 xl:flex dark:border-zinc-800 dark:bg-zinc-900">
          <Search size={17} className="text-zinc-400" aria-hidden="true" />
          <input className="w-full bg-transparent text-sm font-semibold text-zinc-700 outline-none placeholder:text-zinc-400 dark:text-zinc-100" placeholder={t('common.searchPlaceholder')} />
        </div>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <button type="button" onClick={toggleTheme} className="grid h-10 w-10 place-items-center rounded-full border border-zinc-200 bg-white text-amber-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            {theme === 'dark' ? <Moon size={18} aria-hidden="true" /> : <SunMedium size={18} aria-hidden="true" />}
          </button>
          <button type="button" onClick={toggleLanguage} className="hidden h-10 items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 text-sm font-black text-zinc-700 shadow-sm sm:inline-flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
            <Languages size={16} aria-hidden="true" />
            {language.toUpperCase()}
          </button>
          <button type="button" className="relative grid h-10 w-10 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
            <Bell size={18} aria-hidden="true" />
            <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white">1</span>
          </button>
          <ProfileMenu />
          <button type="button" onClick={() => setView('coach')} className="hidden h-10 items-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-bold text-white shadow-soft xl:inline-flex dark:bg-white dark:text-zinc-950">
            <Sparkles size={16} aria-hidden="true" />
            {t('common.aiPlan')}
          </button>
        </div>
      </div>
    </header>
  );
}
```

## frontend/src/components/Flashcard.jsx

```jsx
import { RotateCcw, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSettings } from '../features/settings/SettingsContext.jsx';
import { ratingConfig } from '../utils/srs.js';
import { speakWord } from '../utils/speech.js';
import { cleanText } from '../utils/text.js';

export function Flashcard({ words, onRate }) {
  const { t } = useSettings();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const current = words[index % Math.max(words.length, 1)];

  const progress = useMemo(() => {
    if (!words.length) {
      return '0/0';
    }

    return `${index + 1}/${words.length}`;
  }, [index, words.length]);

  if (!current) {
    return (
      <section className="grid min-h-80 place-items-center rounded-lg border border-dashed border-zinc-300 bg-white p-6 text-center">
        <div>
          <p className="text-lg font-bold text-zinc-950">{t('flashcard.emptyTitle')}</p>
          <p className="mt-2 text-sm font-medium text-zinc-500">{t('flashcard.emptySubtitle')}</p>
        </div>
      </section>
    );
  }

  const moveNext = () => {
    setRevealed(false);
    setIndex((value) => (value + 1) % words.length);
  };

  const handleRate = (rating) => {
    onRate(current, rating);
    moveNext();
  };

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-bold text-zinc-600">{progress}</span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => speakWord(current.word)}
            className="grid h-9 w-9 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
            title={t('flashcard.pronounce')}
            aria-label={`${t('flashcard.pronounce')} ${current.word}`}
          >
            <Volume2 size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={moveNext}
            className="grid h-9 w-9 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
            title={t('flashcard.next')}
            aria-label={t('flashcard.next')}
          >
            <RotateCcw size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-5 grid min-h-72 place-items-center rounded-lg border border-zinc-100 bg-zinc-50 p-6 text-center">
        {!revealed ? (
          <button type="button" onClick={() => setRevealed(true)} className="w-full rounded-lg p-6">
            <span className="block text-7xl" aria-hidden="true">
              {cleanText(current.image)}
            </span>
            <span className="mt-6 inline-flex rounded-lg bg-emerald-600 px-5 py-3 text-sm font-bold text-white">
              {t('flashcard.showAnswer')}
            </span>
          </button>
        ) : (
          <div className="w-full">
            <span className="text-6xl" aria-hidden="true">
              {cleanText(current.image)}
            </span>
            <h2 className="mt-5 text-3xl font-bold text-zinc-950">{cleanText(current.word)}</h2>
            <p className="mt-1 text-base font-semibold text-zinc-500">{cleanText(current.ipa)}</p>
            <p className="mt-4 text-lg font-bold text-emerald-700">{cleanText(current.meaningVi)}</p>
            <p className="mt-3 text-sm font-medium text-zinc-600">{cleanText(current.example)}</p>
          </div>
        )}
      </div>

      {revealed && (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.entries(ratingConfig).map(([rating, config]) => (
            <button
              key={rating}
              type="button"
              onClick={() => handleRate(rating)}
              className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-bold transition hover:shadow-soft ${config.tone}`}
            >
              {t(`flashcard.ratings.${rating}`)}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
```

## frontend/src/components/MemoryPalace3DArtViewer.jsx

```jsx
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function normalize(value) {
  return String(value || '').toLowerCase().replace(/\u0000/g, '').trim();
}

function objectKind(object) {
  const name = normalize(`${object.word} ${object.name}`);
  const checks = [
    ['bed', ['bed', 'mattress', 'blanket', 'bedspread', 'comforter']],
    ['pillow', ['pillow', 'pillowcase', 'cushion']],
    ['lamp', ['lamp']],
    ['mirror', ['mirror']],
    ['curtain', ['curtain', 'blind']],
    ['wardrobe', ['wardrobe', 'closet', 'chest of drawers']],
    ['carpet', ['carpet', 'rug']],
    ['desk', ['desk', 'table', 'dressing table']],
    ['chair', ['chair']],
    ['laptop', ['laptop']],
    ['monitor', ['monitor', 'screen']],
    ['keyboard', ['keyboard']],
    ['mouse', ['mouse']],
    ['printer', ['printer', 'scanner']],
    ['window', ['window']],
    ['door', ['door']],
    ['refrigerator', ['refrigerator', 'fridge', 'freezer']],
    ['stove', ['stove', 'oven']],
    ['microwave', ['microwave']],
    ['toaster', ['toaster']],
    ['blender', ['blender']],
    ['cabinet', ['cabinet', 'cupboard']],
    ['pot', ['pot', 'pan']],
    ['bowl', ['bowl']],
    ['book', ['book', 'notebook', 'folder']],
    ['pen', ['pen', 'pencil', 'ruler']],
    ['calculator', ['calculator']]
  ];

  return checks.find(([, words]) => words.some((word) => name.includes(word)))?.[0] || 'generic';
}

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.58,
    metalness: options.metalness ?? 0.03,
    transparent: options.transparent || false,
    opacity: options.opacity ?? 1
  });
}

function addBox(group, size, position, color, options = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), material(color, options));
  mesh.position.set(position.x, position.y, position.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addCylinder(group, radiusTop, radiusBottom, height, position, color, radialSegments = 32) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments),
    material(color)
  );
  mesh.position.set(position.x, position.y, position.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addSphere(group, radius, position, color, scale = { x: 1, y: 1, z: 1 }) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 18), material(color));
  mesh.scale.set(scale.x, scale.y, scale.z);
  mesh.position.set(position.x, position.y, position.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addPlane(group, size, position, color, options = {}) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size.x, size.y), material(color, options));
  mesh.position.set(position.x, position.y, position.z);
  if (options.rotation) mesh.rotation.set(options.rotation.x || 0, options.rotation.y || 0, options.rotation.z || 0);
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function buildBed(group, object) {
  const s = object.scale || { x: 2.6, y: 0.6, z: 1.5 };
  addBox(group, { x: s.x, y: 0.28, z: s.z }, { x: 0, y: 0.18, z: 0 }, '#8b5a2b');
  addBox(group, { x: s.x * 0.92, y: 0.28, z: s.z * 0.86 }, { x: 0, y: 0.48, z: 0 }, '#f8fafc');
  addBox(group, { x: s.x * 0.52, y: 0.1, z: s.z * 0.82 }, { x: 0.24, y: 0.68, z: 0.1 }, object.color || '#60a5fa');
  addSphere(group, 0.24, { x: -s.x * 0.3, y: 0.78, z: -s.z * 0.18 }, '#e0f2fe', { x: 1.45, y: 0.35, z: 0.82 });
  addSphere(group, 0.24, { x: -s.x * 0.3, y: 0.78, z: s.z * 0.22 }, '#e0f2fe', { x: 1.45, y: 0.35, z: 0.82 });
  addBox(group, { x: 0.16, y: 1.1, z: s.z * 1.02 }, { x: -s.x * 0.55, y: 0.62, z: 0 }, '#7c2d12');
}

function buildDesk(group, object) {
  const s = object.scale || { x: 1.6, y: 0.8, z: 0.85 };
  addBox(group, { x: s.x, y: 0.12, z: s.z }, { x: 0, y: s.y, z: 0 }, object.color || '#d97706');
  [-1, 1].forEach((x) => {
    [-1, 1].forEach((z) => addBox(group, { x: 0.1, y: s.y, z: 0.1 }, { x: x * s.x * 0.42, y: s.y * 0.45, z: z * s.z * 0.38 }, '#7c2d12'));
  });
  addBox(group, { x: s.x * 0.32, y: s.y * 0.58, z: s.z * 0.36 }, { x: s.x * 0.28, y: s.y * 0.43, z: -s.z * 0.18 }, '#b45309');
  addBox(group, { x: s.x * 0.24, y: 0.04, z: 0.04 }, { x: s.x * 0.28, y: s.y * 0.55, z: -s.z * 0.38 }, '#fde68a');
}

function buildChair(group, object) {
  const c = object.color || '#14b8a6';
  addBox(group, { x: 0.72, y: 0.14, z: 0.68 }, { x: 0, y: 0.55, z: 0 }, c);
  addBox(group, { x: 0.72, y: 0.88, z: 0.12 }, { x: 0, y: 1.0, z: -0.33 }, c);
  [-1, 1].forEach((x) => {
    [-1, 1].forEach((z) => addBox(group, { x: 0.08, y: 0.55, z: 0.08 }, { x: x * 0.28, y: 0.28, z: z * 0.25 }, '#0f766e'));
  });
}

function buildLamp(group, object) {
  addCylinder(group, 0.06, 0.06, 0.84, { x: 0, y: 0.56, z: 0 }, '#475569', 18);
  addCylinder(group, 0.34, 0.5, 0.38, { x: 0, y: 1.12, z: 0 }, object.color || '#facc15', 32);
  addCylinder(group, 0.28, 0.28, 0.08, { x: 0, y: 0.1, z: 0 }, '#64748b', 24);
  addSphere(group, 0.15, { x: 0, y: 1.25, z: 0 }, '#fde68a', { x: 1, y: 0.7, z: 1 });
}

function buildMirror(group, object) {
  addBox(group, { x: 0.98, y: 1.52, z: 0.08 }, { x: 0, y: 0.92, z: 0 }, '#7c3aed');
  addBox(group, { x: 0.82, y: 1.32, z: 0.04 }, { x: 0, y: 0.92, z: 0.05 }, '#dbeafe', { metalness: 0.15, roughness: 0.22 });
}

function buildWindow(group) {
  addBox(group, { x: 1.28, y: 1.04, z: 0.08 }, { x: 0, y: 1.2, z: 0 }, '#0ea5e9');
  addBox(group, { x: 1.1, y: 0.86, z: 0.04 }, { x: 0, y: 1.2, z: 0.05 }, '#bae6fd', { transparent: true, opacity: 0.72 });
  addBox(group, { x: 0.06, y: 0.94, z: 0.06 }, { x: 0, y: 1.2, z: 0.1 }, '#0284c7');
  addBox(group, { x: 1.12, y: 0.06, z: 0.06 }, { x: 0, y: 1.2, z: 0.1 }, '#0284c7');
}

function buildDoor(group) {
  addBox(group, { x: 0.92, y: 2.12, z: 0.12 }, { x: 0, y: 1.06, z: 0 }, '#a16207');
  addBox(group, { x: 0.68, y: 0.72, z: 0.04 }, { x: 0, y: 1.34, z: 0.08 }, '#854d0e');
  addSphere(group, 0.06, { x: 0.32, y: 1.05, z: 0.1 }, '#fde68a');
}

function buildWardrobe(group, object) {
  addBox(group, { x: 1.2, y: 2.05, z: 0.7 }, { x: 0, y: 1.02, z: 0 }, object.color || '#92400e');
  addBox(group, { x: 0.04, y: 1.8, z: 0.74 }, { x: 0, y: 1.02, z: 0.02 }, '#78350f');
  addSphere(group, 0.045, { x: -0.12, y: 1.02, z: 0.4 }, '#fde68a');
  addSphere(group, 0.045, { x: 0.12, y: 1.02, z: 0.4 }, '#fde68a');
}

function buildLaptop(group) {
  addBox(group, { x: 0.9, y: 0.06, z: 0.55 }, { x: 0, y: 0.5, z: 0.1 }, '#334155');
  const screen = addBox(group, { x: 0.88, y: 0.58, z: 0.05 }, { x: 0, y: 0.84, z: -0.18 }, '#0f172a');
  screen.rotation.x = -0.18;
  addBox(group, { x: 0.74, y: 0.42, z: 0.03 }, { x: 0, y: 0.85, z: -0.15 }, '#38bdf8', { metalness: 0.1, roughness: 0.2 });
}

function buildMonitor(group, object) {
  addBox(group, { x: 1.15, y: 0.72, z: 0.08 }, { x: 0, y: 1.18, z: 0 }, '#0f172a');
  addBox(group, { x: 0.98, y: 0.56, z: 0.04 }, { x: 0, y: 1.18, z: 0.05 }, object.color || '#38bdf8');
  addBox(group, { x: 0.14, y: 0.45, z: 0.12 }, { x: 0, y: 0.64, z: 0 }, '#334155');
  addBox(group, { x: 0.62, y: 0.08, z: 0.36 }, { x: 0, y: 0.4, z: 0 }, '#334155');
}

function buildKeyboard(group) {
  addBox(group, { x: 1.1, y: 0.08, z: 0.36 }, { x: 0, y: 0.38, z: 0 }, '#475569');
  for (let i = 0; i < 8; i += 1) {
    addBox(group, { x: 0.08, y: 0.03, z: 0.05 }, { x: -0.42 + i * 0.12, y: 0.44, z: 0.01 }, '#cbd5e1');
  }
}

function buildMouse(group) {
  addSphere(group, 0.25, { x: 0, y: 0.4, z: 0 }, '#111827', { x: 0.8, y: 0.32, z: 1.1 });
  addBox(group, { x: 0.02, y: 0.03, z: 0.18 }, { x: 0, y: 0.5, z: -0.04 }, '#94a3b8');
}

function buildPrinter(group) {
  addBox(group, { x: 1.0, y: 0.46, z: 0.72 }, { x: 0, y: 0.48, z: 0 }, '#64748b');
  addBox(group, { x: 0.74, y: 0.06, z: 0.58 }, { x: 0, y: 0.74, z: 0.02 }, '#f8fafc');
  addBox(group, { x: 0.78, y: 0.05, z: 0.52 }, { x: 0, y: 0.23, z: 0.18 }, '#e2e8f0');
}

function buildRefrigerator(group) {
  addBox(group, { x: 0.92, y: 2.0, z: 0.74 }, { x: 0, y: 1.0, z: 0 }, '#e2e8f0');
  addBox(group, { x: 0.04, y: 1.72, z: 0.04 }, { x: 0.36, y: 1.0, z: 0.4 }, '#94a3b8');
  addBox(group, { x: 0.86, y: 0.04, z: 0.04 }, { x: 0, y: 1.36, z: 0.4 }, '#cbd5e1');
}

function buildStove(group) {
  addBox(group, { x: 1.12, y: 0.72, z: 0.82 }, { x: 0, y: 0.4, z: 0 }, '#334155');
  [-0.28, 0.28].forEach((x) => {
    [-0.18, 0.18].forEach((z) => addCylinder(group, 0.12, 0.12, 0.03, { x, y: 0.78, z }, '#0f172a', 24));
  });
  addBox(group, { x: 0.78, y: 0.34, z: 0.04 }, { x: 0, y: 0.34, z: 0.43 }, '#94a3b8');
}

function buildMicrowave(group) {
  addBox(group, { x: 0.9, y: 0.52, z: 0.5 }, { x: 0, y: 0.56, z: 0 }, '#64748b');
  addBox(group, { x: 0.52, y: 0.32, z: 0.04 }, { x: -0.12, y: 0.57, z: 0.27 }, '#0f172a');
  addBox(group, { x: 0.12, y: 0.32, z: 0.04 }, { x: 0.32, y: 0.57, z: 0.27 }, '#cbd5e1');
}

function buildToaster(group, object) {
  addBox(group, { x: 0.62, y: 0.4, z: 0.42 }, { x: 0, y: 0.42, z: 0 }, object.color || '#f97316');
  addBox(group, { x: 0.44, y: 0.03, z: 0.08 }, { x: 0, y: 0.65, z: 0 }, '#475569');
}

function buildBlender(group) {
  addCylinder(group, 0.22, 0.28, 0.36, { x: 0, y: 0.36, z: 0 }, '#16a34a', 24);
  addCylinder(group, 0.22, 0.16, 0.46, { x: 0, y: 0.78, z: 0 }, '#bae6fd', 24);
  addBox(group, { x: 0.36, y: 0.06, z: 0.36 }, { x: 0, y: 1.03, z: 0 }, '#0f172a');
}

function buildCabinet(group, object) {
  addBox(group, { x: 1.16, y: 1.55, z: 0.6 }, { x: 0, y: 0.78, z: 0 }, object.color || '#b45309');
  addBox(group, { x: 0.04, y: 1.34, z: 0.64 }, { x: 0, y: 0.78, z: 0.03 }, '#78350f');
  addSphere(group, 0.045, { x: -0.12, y: 0.78, z: 0.34 }, '#fde68a');
  addSphere(group, 0.045, { x: 0.12, y: 0.78, z: 0.34 }, '#fde68a');
}

function buildPot(group) {
  addCylinder(group, 0.28, 0.24, 0.28, { x: 0, y: 0.42, z: 0 }, '#94a3b8', 32);
  addCylinder(group, 0.3, 0.3, 0.04, { x: 0, y: 0.58, z: 0 }, '#64748b', 32);
  addSphere(group, 0.08, { x: 0, y: 0.63, z: 0 }, '#334155');
}

function buildBowl(group, object) {
  addSphere(group, 0.32, { x: 0, y: 0.42, z: 0 }, object.color || '#f9a8d4', { x: 1, y: 0.42, z: 1 });
  addSphere(group, 0.24, { x: 0, y: 0.48, z: 0 }, '#fff7ed', { x: 1, y: 0.24, z: 1 });
}

function buildBook(group, object) {
  addBox(group, { x: 0.62, y: 0.1, z: 0.82 }, { x: 0, y: 0.4, z: 0 }, object.color || '#8b5cf6');
  addBox(group, { x: 0.05, y: 0.11, z: 0.84 }, { x: -0.28, y: 0.41, z: 0 }, '#f8fafc');
}

function buildPen(group, object) {
  const pen = addCylinder(group, 0.04, 0.04, 0.9, { x: 0, y: 0.42, z: 0 }, object.color || '#ef4444', 16);
  pen.rotation.z = Math.PI / 2;
  addCylinder(group, 0.05, 0.0, 0.18, { x: 0.54, y: 0.42, z: 0 }, '#111827', 16).rotation.z = Math.PI / 2;
}

function buildCalculator(group) {
  addBox(group, { x: 0.48, y: 0.12, z: 0.66 }, { x: 0, y: 0.42, z: 0 }, '#334155');
  addBox(group, { x: 0.34, y: 0.03, z: 0.12 }, { x: 0, y: 0.5, z: -0.2 }, '#bfdbfe');
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      addBox(group, { x: 0.06, y: 0.03, z: 0.06 }, { x: -0.12 + col * 0.12, y: 0.51, z: -0.02 + row * 0.1 }, '#e2e8f0');
    }
  }
}

function buildGeneric(group, object) {
  addSphere(group, 0.38, { x: 0, y: 0.58, z: 0 }, object.color || '#2563eb', { x: 1, y: 0.86, z: 1 });
  addCylinder(group, 0.28, 0.34, 0.18, { x: 0, y: 0.18, z: 0 }, '#cbd5e1', 28);
}

function buildObject(group, object) {
  const kind = objectKind(object);
  const builders = {
    bed: buildBed,
    pillow: buildBowl,
    lamp: buildLamp,
    mirror: buildMirror,
    curtain: buildWindow,
    wardrobe: buildWardrobe,
    carpet: (target, item) => addBox(target, { x: item.scale?.x || 2.4, y: 0.04, z: item.scale?.z || 1.5 }, { x: 0, y: 0.05, z: 0 }, item.color || '#a7f3d0'),
    desk: buildDesk,
    chair: buildChair,
    laptop: buildLaptop,
    monitor: buildMonitor,
    keyboard: buildKeyboard,
    mouse: buildMouse,
    printer: buildPrinter,
    window: buildWindow,
    door: buildDoor,
    refrigerator: buildRefrigerator,
    stove: buildStove,
    microwave: buildMicrowave,
    toaster: buildToaster,
    blender: buildBlender,
    cabinet: buildCabinet,
    pot: buildPot,
    bowl: buildBowl,
    book: buildBook,
    pen: buildPen,
    calculator: buildCalculator,
    generic: buildGeneric
  };

  builders[kind](group, object);
}

function makeLabelTexture(text, subtext) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.roundRect(14, 14, 612, 192, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 48px Arial';
  ctx.fillText(String(text || '').toUpperCase().slice(0, 18), 38, 88);
  ctx.fillStyle = '#bbf7d0';
  ctx.font = '700 32px Arial';
  ctx.fillText(String(subtext || '').slice(0, 32), 38, 142);

  return new THREE.CanvasTexture(canvas);
}

function addLabel(scene, object) {
  const texture = makeLabelTexture(object.word, object.meaningVi || object.name);
  const labelMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(labelMaterial);
  const scale = object.scale || { y: 1 };
  sprite.position.set(object.position.x, object.position.y + Math.max(scale.y || 1, 0.6) + 0.55, object.position.z);
  sprite.scale.set(1.75, 0.62, 1);
  scene.add(sprite);
  return { texture, labelMaterial, sprite };
}

function addRoom(scene, room) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(room.width, 0.06, room.depth),
    material('#edf2f7', { roughness: 0.95 })
  );
  floor.position.y = -0.04;
  floor.receiveShadow = true;
  scene.add(floor);

  const floorGrid = new THREE.GridHelper(Math.max(room.width, room.depth), 14, '#94a3b8', '#cbd5e1');
  floorGrid.position.y = 0.02;
  scene.add(floorGrid);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(room.width, room.height, 0.08),
    material('#f8fafc', { roughness: 0.9 })
  );
  backWall.position.set(0, room.height / 2, -room.depth / 2);
  scene.add(backWall);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, room.height, room.depth),
    material('#eef2ff', { roughness: 0.9 })
  );
  leftWall.position.set(-room.width / 2, room.height / 2, 0);
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, room.height, room.depth * 0.46),
    material('#f1f5f9', { roughness: 0.9 })
  );
  rightWall.position.set(room.width / 2, room.height / 2, -room.depth * 0.27);
  scene.add(rightWall);

  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(1.55, 48),
    material('#d1fae5', { roughness: 0.9 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.4, 0.03, 0.65);
  rug.receiveShadow = true;
  scene.add(rug);
}

function addSceneObject(scene, object) {
  const group = new THREE.Group();
  group.position.set(object.position.x, object.position.y, object.position.z);
  buildObject(group, object);
  scene.add(group);
  const labelAssets = addLabel(scene, object);
  return { group, ...labelAssets };
}

function disposeObject(object) {
  object.traverse?.((child) => {
    child.geometry?.dispose?.();
    if (Array.isArray(child.material)) {
      child.material.forEach((item) => item.dispose?.());
    } else {
      child.material?.dispose?.();
    }
  });
}

export function MemoryPalace3DArtViewer({ scene3d }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !scene3d?.objects?.length) {
      return undefined;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f8fafc');

    const camera = new THREE.PerspectiveCamera(46, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(5.8, 4.2, 6.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1, 0);
    controls.minDistance = 4;
    controls.maxDistance = 15;

    scene.add(new THREE.HemisphereLight('#ffffff', '#cbd5e1', 1.45));

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
    keyLight.position.set(3.5, 6, 4.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    scene.add(keyLight);

    const fillLight = new THREE.PointLight('#bfdbfe', 1.1, 12);
    fillLight.position.set(-3.2, 2.6, 3.2);
    scene.add(fillLight);

    addRoom(scene, scene3d.room || { width: 8.8, height: 3.4, depth: 7.4 });
    const assets = scene3d.objects.map((object) => addSceneObject(scene, object));

    let frameId = 0;
    const render = () => {
      frameId = requestAnimationFrame(render);
      controls.update();
      renderer.render(scene, camera);
    };
    render();

    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      assets.forEach((asset) => {
        scene.remove(asset.group);
        scene.remove(asset.sprite);
        disposeObject(asset.group);
        asset.texture.dispose();
        asset.labelMaterial.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [scene3d]);

  return <div ref={containerRef} className="h-[620px] w-full overflow-hidden rounded-lg bg-slate-50" />;
}
```

## frontend/src/components/MemoryPalace3DViewer.jsx

```jsx
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function makeLabelTexture(text, subtext) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(17, 24, 39, 0.92)';
  ctx.roundRect(12, 12, 488, 168, 28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px Arial';
  ctx.fillText(text.toUpperCase(), 36, 78);
  ctx.fillStyle = '#a7f3d0';
  ctx.font = 'bold 30px Arial';
  ctx.fillText(subtext.slice(0, 26), 36, 128);

  return new THREE.CanvasTexture(canvas);
}

function addLabel(scene, object) {
  const texture = makeLabelTexture(object.word, object.meaningVi || object.name);
  const labelMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(labelMaterial);
  sprite.position.set(object.position.x, object.position.y + object.scale.y + 0.55, object.position.z);
  sprite.scale.set(1.55, 0.58, 1);
  scene.add(sprite);
  return { texture, labelMaterial, sprite };
}

function addRoom(scene, room) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(room.width, 0.05, room.depth),
    new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.9 })
  );
  floor.position.y = -0.04;
  scene.add(floor);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(room.width, room.height, 0.08),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.85 })
  );
  backWall.position.set(0, room.height / 2, -room.depth / 2);
  scene.add(backWall);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, room.height, room.depth),
    new THREE.MeshStandardMaterial({ color: '#eef2ff', roughness: 0.85 })
  );
  leftWall.position.set(-room.width / 2, room.height / 2, 0);
  scene.add(leftWall);

  const grid = new THREE.GridHelper(Math.max(room.width, room.depth), 12, '#94a3b8', '#cbd5e1');
  grid.position.y = 0.02;
  scene.add(grid);
}

function addSceneObject(scene, object) {
  const geometry = new THREE.BoxGeometry(object.scale.x, object.scale.y, object.scale.z);
  const meshMaterial = new THREE.MeshStandardMaterial({
    color: object.color,
    roughness: 0.55,
    metalness: 0.05
  });
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.position.set(object.position.x, object.position.y, object.position.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  const labelAssets = addLabel(scene, object);
  return { geometry, meshMaterial, mesh, ...labelAssets };
}

export function MemoryPalace3DViewer({ scene3d }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !scene3d?.objects?.length) {
      return undefined;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f8fafc');

    const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(5.5, 4.1, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1, 0);
    controls.minDistance = 4;
    controls.maxDistance = 14;

    const ambient = new THREE.AmbientLight('#ffffff', 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.2);
    keyLight.position.set(3, 6, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    addRoom(scene, scene3d.room || { width: 8, height: 3.2, depth: 7 });
    const assets = scene3d.objects.map((object) => addSceneObject(scene, object));

    let frameId = 0;
    const render = () => {
      frameId = requestAnimationFrame(render);
      controls.update();
      renderer.render(scene, camera);
    };
    render();

    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      assets.forEach((asset) => {
        scene.remove(asset.mesh);
        scene.remove(asset.sprite);
        asset.geometry.dispose();
        asset.meshMaterial.dispose();
        asset.texture.dispose();
        asset.labelMaterial.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [scene3d]);

  return <div ref={containerRef} className="h-[540px] w-full overflow-hidden rounded-lg bg-slate-50" />;
}
```

## frontend/src/components/Sidebar.jsx

```jsx
import {
  Bot,
  Brain,
  CalendarCheck,
  Camera,
  Compass,
  FolderPlus,
  LayoutDashboard,
  LibraryBig,
  LogOut,
  MessageSquareText,
  Mic2,
  PenLine,
  ShieldCheck,
  UsersRound,
  Sparkles
} from 'lucide-react';

const navGroups = [
  {
    label: 'Tá»« vá»±ng',
    items: [
      { id: 'dashboard', label: 'Trang chá»§', icon: LayoutDashboard },
      { id: 'sets', label: 'Bá»™ tá»« cá»§a tÃ´i', icon: FolderPlus },
      { id: 'explore', label: 'KhÃ¡m phÃ¡ bá»™ tá»«', icon: Compass },
      { id: 'review', label: 'Lá»‹ch Ã´n', icon: CalendarCheck }
    ]
  },
  {
    label: 'Luyá»‡n táº­p',
    items: [
      { id: 'study', label: 'Há»c tá»«', icon: LibraryBig },
      { id: 'writing', label: 'Luyá»‡n viáº¿t', icon: PenLine },
      { id: 'speaking', label: 'Luyá»‡n nÃ³i', icon: Mic2 },
      { id: 'conversation', label: 'Há»™i thoáº¡i AI', icon: MessageSquareText },
      { id: 'palace', label: 'Memory Palace 3D', icon: Camera }
    ]
  },
  {
    label: 'Cá»™ng Ä‘á»“ng',
    items: [{ id: 'community', label: 'Cá»™ng Ä‘á»“ng', icon: UsersRound }]
  },
  {
    label: 'Há»‡ thá»‘ng',
    items: [
      { id: 'coach', label: 'AI Coach', icon: Brain },
      { id: 'admin', label: 'Quáº£n trá»‹', icon: ShieldCheck }
    ]
  }
];

export function Sidebar({ view, setView }) {
  return (
    <aside className="border-b border-zinc-200/80 bg-white/75 px-4 py-4 backdrop-blur-xl lg:sticky lg:top-16 lg:min-h-[calc(100vh-4rem)] lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-5">
      <div className="glass-panel rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-orange-100 to-sky-100 text-2xl">
            ðŸ§‘â€ðŸš€
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-zinc-950">Administrator</p>
            <p className="truncate text-xs font-semibold text-zinc-500">vuanhtuanfoc@gmail...</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-emerald-50 px-2 py-2">
            <p className="text-lg font-black text-emerald-700">12</p>
            <p className="text-[10px] font-bold uppercase text-emerald-700">Streak</p>
          </div>
          <div className="rounded-lg bg-sky-50 px-2 py-2">
            <p className="text-lg font-black text-sky-700">78%</p>
            <p className="text-[10px] font-bold uppercase text-sky-700">ÄÃºng</p>
          </div>
          <div className="rounded-lg bg-amber-50 px-2 py-2">
            <p className="text-lg font-black text-amber-700">42</p>
            <p className="text-[10px] font-bold uppercase text-amber-700">Yáº¿u</p>
          </div>
        </div>
      </div>

      <nav className="mt-4 flex gap-3 overflow-x-auto pb-1 lg:block lg:space-y-5 lg:overflow-visible lg:pb-0">
        {navGroups.map((group) => (
          <div key={group.label} className="min-w-52 shrink-0 lg:min-w-0">
            <p className="mb-2 px-2 text-xs font-black uppercase tracking-wide text-zinc-400">{group.label}</p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`group flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-bold transition ${
                      active
                        ? 'bg-sky-50 text-sky-700 shadow-sm ring-1 ring-sky-100'
                        : 'text-zinc-600 hover:bg-white hover:text-zinc-950 hover:shadow-sm'
                    }`}
                  >
                    <span
                      className={`grid h-8 w-8 place-items-center rounded-lg transition ${
                        active
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-zinc-100 text-zinc-500 group-hover:bg-emerald-50 group-hover:text-emerald-700'
                      }`}
                    >
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-6 hidden rounded-lg border border-emerald-100 bg-emerald-50 p-4 lg:block">
        <div className="flex items-center gap-2 text-emerald-700">
          <Bot size={18} aria-hidden="true" />
          <p className="text-sm font-black">AI Ä‘ang theo dÃµi tiáº¿n Ä‘á»™</p>
        </div>
        <p className="mt-2 text-xs font-semibold leading-5 text-emerald-800/80">
          HÃ´m nay nÃªn Ã´n 20 tá»« vÃ  luyá»‡n nÃ³i 8 phÃºt.
        </p>
      </div>

      <button
        type="button"
        className="mt-4 hidden min-h-11 w-full items-center gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-bold text-zinc-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 lg:flex"
      >
        <LogOut size={18} aria-hidden="true" />
        ÄÄƒng xuáº¥t
      </button>
    </aside>
  );
}

const navItems = [
  { id: 'dashboard', label: 'Tá»•ng quan', icon: LayoutDashboard },
  { id: 'study', label: 'Há»c tá»«', icon: LibraryBig },
  { id: 'sets', label: 'Bá»™ tá»«', icon: FolderPlus },
  { id: 'review', label: 'Ã”n táº­p', icon: CalendarCheck },
  { id: 'palace', label: 'Memory Palace', icon: Camera },
  { id: 'coach', label: 'AI Coach', icon: Brain }
];

function SidebarLegacy({ view, setView }) {
  return (
    <aside className="border-b border-zinc-200 bg-white/90 px-4 py-3 lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-600 text-white">
          <Sparkles size={22} aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Cognitive AI</p>
          <h1 className="text-lg font-bold text-zinc-950">English Learning</h1>
        </div>
      </div>

      <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:mt-8 lg:flex-col lg:overflow-visible lg:pb-0">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-soft'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
              }`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
```

## frontend/src/components/StatCard.jsx

```jsx
export function StatCard({ label, value, accent, icon: Icon }) {
  return (
    <section className="interactive-card rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-zinc-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-zinc-950">{value}</p>
        </div>
        <div className={`grid h-11 w-11 place-items-center rounded-lg ${accent}`}>
          <Icon size={21} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
```

## frontend/src/components/TopicCard.jsx

```jsx
import { useSettings } from '../features/settings/SettingsContext.jsx';
import { cleanText } from '../utils/text.js';

const topicTone = {
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  indigo: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  rose: 'border-rose-200 bg-rose-50 text-rose-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-700',
  sky: 'border-sky-200 bg-sky-50 text-sky-700',
  violet: 'border-violet-200 bg-violet-50 text-violet-700'
};

export function TopicCard({ topic, wordCount, active, onClick }) {
  const { language, t } = useSettings();
  const title = cleanText(topic.name);
  const subtitle = language === 'vi' ? cleanText(topic.nameVi) : cleanText(topic.description || topic.nameVi);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`interactive-card min-h-32 rounded-lg border p-4 text-left transition ${
        active ? 'border-emerald-500 bg-white shadow-soft' : 'border-zinc-200 bg-white hover:border-emerald-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-3xl" aria-hidden="true">
          {topic.icon}
        </span>
        <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${topicTone[topic.color]}`}>
          {wordCount} {t('common.words')}
        </span>
      </div>
      <h3 className="mt-3 text-base font-bold text-zinc-950">{title}</h3>
      <p className="mt-1 line-clamp-2 text-sm font-medium text-zinc-500">{subtitle}</p>
    </button>
  );
}
```

## frontend/src/components/TopNav.jsx

```jsx
import { Bell, Languages, Search, Sparkles, SunMedium, UserRound } from 'lucide-react';

const topLinks = [
  { id: 'dashboard', label: 'Trang chá»§' },
  { id: 'sets', label: 'Bá»™ tá»« cá»§a tÃ´i' },
  { id: 'community', label: 'Cá»™ng Ä‘á»“ng' },
  { id: 'explore', label: 'KhÃ¡m phÃ¡ bá»™ tá»«' },
  { id: 'review', label: 'Lá»‹ch Ã´n' },
  { id: 'admin', label: 'Quáº£n trá»‹' }
];

export function TopNav({ view, setView }) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/82 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-[1500px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setView('dashboard')}
          className="flex shrink-0 items-center gap-2 rounded-lg px-1 py-1"
        >
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-amber-300 via-sky-300 to-emerald-400 text-xl shadow-soft">
            ðŸ¤“
          </span>
          <span className="text-xl font-black text-sky-600">
            Vocab<span className="text-amber-500">AI</span>
          </span>
        </button>

        <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {topLinks.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`rounded-lg px-3 py-2 text-sm font-bold transition ${
                  active ? 'bg-emerald-50 text-emerald-700' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto hidden min-w-56 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 xl:flex">
          <Search size={17} className="text-zinc-400" aria-hidden="true" />
          <input
            className="w-full bg-transparent text-sm font-semibold text-zinc-700 outline-none placeholder:text-zinc-400"
            placeholder="TÃ¬m bá»™ tá»«, chá»§ Ä‘á»..."
          />
        </div>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-zinc-200 bg-white text-amber-500 shadow-sm">
            <SunMedium size={18} aria-hidden="true" />
          </button>
          <button type="button" className="hidden h-10 items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 text-sm font-black text-zinc-700 shadow-sm sm:inline-flex">
            <Languages size={16} aria-hidden="true" />
            VI
          </button>
          <button type="button" className="relative grid h-10 w-10 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-sm">
            <Bell size={18} aria-hidden="true" />
            <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white">
              1
            </span>
          </button>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-emerald-700 shadow-sm">
            <UserRound size={19} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setView('coach')} className="hidden h-10 items-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-bold text-white shadow-soft xl:inline-flex">
            <Sparkles size={16} aria-hidden="true" />
            AI Plan
          </button>
        </div>
      </div>
    </header>
  );
}
```

## frontend/src/components/VocabularyCard.jsx

```jsx
import { Star, Volume2 } from 'lucide-react';
import { useSettings } from '../features/settings/SettingsContext.jsx';
import { speakWord } from '../utils/speech.js';
import { cleanText } from '../utils/text.js';

export function VocabularyCard({ word, favorite, onToggleFavorite }) {
  const { t } = useSettings();

  return (
    <article className="interactive-card rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-lg bg-zinc-100 text-2xl" aria-hidden="true">
            {cleanText(word.image)}
          </span>
          <div>
            <h3 className="text-lg font-bold text-zinc-950">{word.word}</h3>
            <p className="text-sm font-medium text-zinc-500">{cleanText(word.ipa)}</p>
          </div>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label={`${t('flashcard.pronounce')} ${word.word}`}
            onClick={() => speakWord(word.word)}
            className="grid h-9 w-9 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
            title={t('flashcard.pronounce')}
          >
            <Volume2 size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={favorite ? t('vocabCard.unfavorite') : t('vocabCard.favorite')}
            onClick={onToggleFavorite}
            className={`grid h-9 w-9 place-items-center rounded-lg ${
              favorite ? 'bg-amber-100 text-amber-700' : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950'
            }`}
            title={favorite ? t('vocabCard.unfavorite') : t('vocabCard.favorite')}
          >
            <Star size={18} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </div>
      </div>
      <dl className="mt-4 grid gap-3 text-sm">
        <div>
          <dt className="font-semibold text-zinc-500">{t('vocabCard.meaning')}</dt>
          <dd className="mt-1 font-medium text-zinc-950">{cleanText(word.meaningVi)}</dd>
        </div>
        <div>
          <dt className="font-semibold text-zinc-500">{t('vocabCard.example')}</dt>
          <dd className="mt-1 font-medium text-zinc-950">{cleanText(word.example)}</dd>
        </div>
        <div>
          <dt className="font-semibold text-zinc-500">{t('vocabCard.partOfSpeech')}</dt>
          <dd className="mt-1 font-medium text-zinc-950">{cleanText(word.partOfSpeech)}</dd>
        </div>
      </dl>
    </article>
  );
}
```

## frontend/src/features/auth/AuthContext.jsx

```jsx
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../utils/api.js';

const AuthContext = createContext(null);

function getStoredUser() {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  async function login(email, password) {
    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('refreshToken', result.refreshToken);
    setUser(result.user);
    setAuthOpen(false);
    return result.user;
  }

  async function register(name, email, password) {
    const result = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('refreshToken', result.refreshToken);
    setUser(result.user);
    setAuthOpen(false);
    return result.user;
  }

  async function updateProfile(profile) {
    const result = await apiRequest('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(profile)
    });
    setUser(result.user);
    return result.user;
  }

  async function logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken })
      });
    } catch {
      // Local logout should still happen if the token is already invalid.
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
  }

  function requestLogin(mode = 'login') {
    setAuthMode(mode);
    setAuthOpen(true);
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      authOpen,
      authMode,
      setAuthOpen,
      setAuthMode,
      requestLogin,
      login,
      register,
      logout,
      updateProfile
    }),
    [authMode, authOpen, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
```

## frontend/src/features/auth/AuthModal.jsx

```jsx
import { LogIn, UserPlus, X } from 'lucide-react';
import { useState } from 'react';
import { useSettings } from '../settings/SettingsContext.jsx';
import { useAuth } from './AuthContext.jsx';

export function AuthModal() {
  const { authOpen, authMode, setAuthMode, setAuthOpen, login, register } = useAuth();
  const { t } = useSettings();
  const [form, setForm] = useState({
    name: '',
    email: 'demo@example.com',
    password: '123456'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!authOpen) return null;

  const isRegister = authMode === 'register';

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isRegister) {
        await register(form.name, form.email, form.password);
      } else {
        await login(form.email, form.password);
      }
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/45 p-4 backdrop-blur-sm">
      <form onSubmit={submit} className="w-full max-w-md rounded-lg bg-white p-5 shadow-2xl dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-emerald-700">
              {isRegister ? t('auth.registerLabel') : t('auth.loginLabel')}
            </p>
            <h2 className="text-2xl font-black text-zinc-950 dark:text-white">
              {isRegister ? t('auth.register') : t('auth.login')}
            </h2>
          </div>
          <button type="button" onClick={() => setAuthOpen(false)} className="grid h-10 w-10 place-items-center rounded-lg bg-zinc-100 text-zinc-600">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {error && <div className="mt-4 rounded-lg bg-rose-50 p-3 text-sm font-bold text-rose-700">{error}</div>}

        {isRegister && (
          <label className="mt-4 block text-sm font-black text-zinc-700 dark:text-zinc-200">
            {t('auth.displayName')}
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="mt-2 min-h-12 w-full rounded-lg border border-zinc-200 px-3 font-bold outline-none focus:border-emerald-300 dark:bg-zinc-950"
              placeholder={t('auth.displayNamePlaceholder')}
            />
          </label>
        )}

        <label className="mt-4 block text-sm font-black text-zinc-700 dark:text-zinc-200">
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            className="mt-2 min-h-12 w-full rounded-lg border border-zinc-200 px-3 font-bold outline-none focus:border-emerald-300 dark:bg-zinc-950"
          />
        </label>

        <label className="mt-4 block text-sm font-black text-zinc-700 dark:text-zinc-200">
          {t('auth.password')}
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
            className="mt-2 min-h-12 w-full rounded-lg border border-zinc-200 px-3 font-bold outline-none focus:border-emerald-300 dark:bg-zinc-950"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 font-black text-white disabled:opacity-60"
        >
          {isRegister ? <UserPlus size={18} aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}
          {loading ? t('auth.submitting') : isRegister ? t('auth.register') : t('auth.login')}
        </button>

        <button
          type="button"
          onClick={() => setAuthMode(isRegister ? 'login' : 'register')}
          className="mt-4 w-full text-center text-sm font-bold text-emerald-700"
        >
          {isRegister ? t('auth.switchToLogin') : t('auth.switchToRegister')}
        </button>
      </form>
    </div>
  );
}
```

## frontend/src/features/auth/GuestGate.jsx

```jsx
import { LockKeyhole } from 'lucide-react';
import { useSettings } from '../settings/SettingsContext.jsx';
import { useAuth } from './AuthContext.jsx';

export function GuestGate({ view, children }) {
  const { isAuthenticated, requestLogin } = useAuth();
  const { t } = useSettings();
  const publicViews = new Set(['dashboard', 'study', 'explore', 'coach']);

  if (isAuthenticated || publicViews.has(view)) {
    return children;
  }

  return (
    <section className="grid min-h-[520px] place-items-center rounded-lg border border-zinc-200 bg-white p-8 text-center shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
      <div className="max-w-md">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-lg bg-amber-50 text-amber-700">
          <LockKeyhole size={28} aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-2xl font-black text-zinc-950 dark:text-white">{t('auth.gateTitle')}</h2>
        <p className="mt-2 text-sm font-semibold leading-6 text-zinc-500">{t('auth.gateDescription')}</p>
        <button
          type="button"
          onClick={() => requestLogin('login')}
          className="mt-5 min-h-11 rounded-lg bg-zinc-950 px-5 text-sm font-black text-white"
        >
          {t('auth.continueLogin')}
        </button>
      </div>
    </section>
  );
}
```

## frontend/src/features/auth/ProfileMenu.jsx

```jsx
import { Award, Camera, LogIn, LogOut, Mail, Save, Target, UserRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSettings } from '../settings/SettingsContext.jsx';
import { useAuth } from './AuthContext.jsx';

const profileLabels = {
  vi: {
    title: 'Hồ sơ học tập',
    subtitle: 'Quản lý avatar, mục tiêu và thông tin tài khoản của bạn.',
    avatar: 'Đổi avatar',
    removeAvatar: 'Bỏ ảnh',
    name: 'Tên hiển thị',
    email: 'Email',
    bio: 'Giới thiệu ngắn',
    bioPlaceholder: 'Mình đang học tiếng Anh để phỏng vấn và giao tiếp công việc.',
    level: 'Trình độ',
    goal: 'Mục tiêu học',
    goalPlaceholder: 'Nhớ 3000 từ Oxford và giao tiếp tự tin hơn.',
    words: 'Từ đã học',
    accuracy: 'Chính xác',
    streak: 'Streak',
    save: 'Lưu hồ sơ',
    saved: 'Đã cập nhật hồ sơ.',
    logout: 'Đăng xuất',
    account: 'Thông tin tài khoản',
    preview: 'Ảnh đại diện',
    heroTitle: 'Tiếp tục hành trình học tập',
    heroHelp: 'Cập nhật hồ sơ để AI hiểu mục tiêu, trình độ và thói quen học của bạn tốt hơn.',
    loginTitle: 'Bạn chưa đăng nhập',
    loginHelp: 'Đăng nhập để lưu tiến độ, lịch ôn, hội thoại và bộ từ cá nhân.',
    login: 'Đăng nhập'
  },
  en: {
    title: 'Learning profile',
    subtitle: 'Manage your avatar, goal, and account details.',
    avatar: 'Change avatar',
    removeAvatar: 'Remove photo',
    name: 'Display name',
    email: 'Email',
    bio: 'Short bio',
    bioPlaceholder: 'I am learning English for interviews and work conversations.',
    level: 'Level',
    goal: 'Learning goal',
    goalPlaceholder: 'Remember 3000 Oxford words and speak more confidently.',
    words: 'Learned words',
    accuracy: 'Accuracy',
    streak: 'Streak',
    save: 'Save profile',
    saved: 'Profile updated.',
    logout: 'Sign out',
    account: 'Account details',
    preview: 'Profile preview',
    heroTitle: 'Continue your learning journey',
    heroHelp: 'Keep your profile fresh so AI can understand your goals, level, and study habits.',
    loginTitle: 'You are not signed in',
    loginHelp: 'Sign in to save progress, review schedules, conversations, and personal sets.',
    login: 'Sign in'
  }
};

const avatarColors = {
  emerald: 'from-emerald-200 to-sky-200 text-emerald-800',
  amber: 'from-amber-200 to-rose-200 text-amber-900',
  violet: 'from-violet-200 to-sky-200 text-violet-800',
  zinc: 'from-zinc-200 to-zinc-400 text-zinc-900'
};

export function ProfileMenu() {
  const { user, isAuthenticated, requestLogin, logout, updateProfile } = useAuth();
  const { language } = useSettings();
  const text = profileLabels[language] || profileLabels.vi;
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    avatarUrl: '',
    avatarColor: 'emerald',
    bio: '',
    level: 'A2',
    goal: ''
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!open || !user) return;
    setForm({
      name: user.name || '',
      email: user.email || '',
      avatarUrl: user.avatarUrl || '',
      avatarColor: user.avatarColor || 'emerald',
      bio: user.bio || '',
      level: user.level || 'A2',
      goal: user.goal || ''
    });
  }, [open, user]);

  function openProfile() {
    setOpen(true);
    setMessage('');
  }

  function chooseAvatar(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setForm((current) => ({ ...current, avatarUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  }

  async function saveProfile() {
    setSaving(true);
    try {
      await updateProfile(form);
      setMessage(text.saved);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  const initial = (form.name || user?.name || 'U').charAt(0).toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={openProfile}
        className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-emerald-50 text-emerald-700 shadow-sm ring-1 ring-emerald-100 transition hover:-translate-y-0.5 hover:shadow-md"
        title={text.title}
      >
        {user?.avatarUrl ? <img src={user.avatarUrl} alt={text.title} className="h-full w-full object-cover" /> : <UserRound size={19} aria-hidden="true" />}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 isolate grid min-h-screen place-items-center overflow-y-auto bg-zinc-950/65 p-4 backdrop-blur-md sm:p-6">
          <button type="button" aria-label="Close profile" onClick={() => setOpen(false)} className="absolute inset-0 cursor-default" />
          <span className="profile-bubble profile-bubble-a" />
          <span className="profile-bubble profile-bubble-b" />
          <span className="profile-bubble profile-bubble-c" />

          <section className="bubble-modal relative z-10 my-6 grid min-h-[min(82vh,760px)] w-full max-w-6xl overflow-hidden rounded-[22px] bg-white shadow-2xl ring-1 ring-white/70 dark:bg-zinc-900 dark:ring-zinc-800 lg:grid-cols-[0.95fr_1.05fr]">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-5 top-5 z-20 grid h-11 w-11 place-items-center rounded-full border border-zinc-200 bg-white/90 text-zinc-600 shadow-sm backdrop-blur transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-200"
            >
              <X size={18} aria-hidden="true" />
            </button>

            <aside className="relative flex min-h-80 flex-col justify-between overflow-hidden bg-[#22061a] p-7 text-white sm:p-10">
              <div className="pointer-events-none absolute -left-24 -top-16 h-72 w-72 rounded-full bg-rose-500/18 blur-3xl" />
              <div className="pointer-events-none absolute right-[-7rem] top-[-4rem] h-80 w-80 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute bottom-[-7rem] left-20 h-64 w-64 rounded-full bg-orange-400/12 blur-3xl" />

              <div className="relative z-10">
                <div className={`grid h-24 w-24 place-items-center overflow-hidden rounded-[28px] bg-gradient-to-br ${avatarColors[form.avatarColor] || avatarColors.emerald} text-4xl font-black shadow-2xl ring-1 ring-white/20`}>
                  {form.avatarUrl ? <img src={form.avatarUrl} alt={text.avatar} className="h-full w-full object-cover" /> : initial}
                </div>
                <h3 className="mt-10 max-w-sm text-4xl font-black leading-[0.98] text-white sm:text-5xl">{text.heroTitle}</h3>
                <p className="mt-6 max-w-sm text-sm font-semibold leading-7 text-zinc-200">{text.heroHelp}</p>
              </div>

              <div className="relative z-10 mt-10 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                  <p className="text-2xl font-black text-white">620</p>
                  <p className="mt-1 text-[11px] font-black uppercase text-zinc-300">{text.words}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                  <p className="text-2xl font-black text-white">78%</p>
                  <p className="mt-1 text-[11px] font-black uppercase text-zinc-300">{text.accuracy}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                  <p className="text-2xl font-black text-white">12</p>
                  <p className="mt-1 text-[11px] font-black uppercase text-zinc-300">{text.streak}</p>
                </div>
              </div>
            </aside>

            <div className="max-h-[calc(100vh-3rem)] overflow-y-auto bg-white p-6 dark:bg-zinc-900 sm:p-10">
              {isAuthenticated ? (
                <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center py-4">
                  <p className="text-sm font-black uppercase tracking-wide text-rose-600">{text.account}</p>
                  <h3 className="mt-3 text-4xl font-black leading-tight text-zinc-950 dark:text-white sm:text-5xl">{text.title}</h3>
                  <p className="mt-3 text-base font-semibold leading-7 text-zinc-500">{text.subtitle}</p>

                  {message && <p className="mt-5 rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">{message}</p>}

                  <div className="mt-7 grid gap-5 md:grid-cols-2">
                    <label className="block text-sm font-black text-zinc-700 dark:text-zinc-200">
                      {text.name}
                      <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="mt-2 min-h-14 w-full rounded-2xl border border-zinc-200 px-4 font-bold outline-none transition focus:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-950" />
                    </label>

                    <label className="block text-sm font-black text-zinc-700 dark:text-zinc-200">
                      {text.level}
                      <div className="mt-2 flex min-h-14 items-center gap-3 rounded-2xl border border-zinc-200 px-4 transition focus-within:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-950">
                        <Award size={17} className="text-zinc-400" aria-hidden="true" />
                        <select value={form.level} onChange={(event) => setForm((current) => ({ ...current, level: event.target.value }))} className="w-full bg-transparent font-bold outline-none">
                          {['A1', 'A2', 'B1', 'B2', 'C1'].map((level) => (
                            <option key={level} value={level}>{level}</option>
                          ))}
                        </select>
                      </div>
                    </label>

                    <label className="block text-sm font-black text-zinc-700 dark:text-zinc-200 md:col-span-2">
                      {text.email}
                      <div className="mt-2 flex min-h-14 items-center gap-3 rounded-2xl border border-zinc-200 px-4 transition focus-within:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-950">
                        <Mail size={17} className="text-zinc-400" aria-hidden="true" />
                        <input value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} className="w-full bg-transparent font-bold outline-none" />
                      </div>
                    </label>

                    <label className="block text-sm font-black text-zinc-700 dark:text-zinc-200 md:col-span-2">
                      {text.goal}
                      <div className="mt-2 flex min-h-14 items-center gap-3 rounded-2xl border border-zinc-200 px-4 transition focus-within:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-950">
                        <Target size={17} className="text-zinc-400" aria-hidden="true" />
                        <input value={form.goal} onChange={(event) => setForm((current) => ({ ...current, goal: event.target.value }))} placeholder={text.goalPlaceholder} className="w-full bg-transparent font-bold outline-none" />
                      </div>
                    </label>

                    <label className="block text-sm font-black text-zinc-700 dark:text-zinc-200 md:col-span-2">
                      {text.bio}
                      <textarea value={form.bio} onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))} placeholder={text.bioPlaceholder} className="mt-2 min-h-32 w-full resize-none rounded-2xl border border-zinc-200 p-4 font-semibold leading-6 outline-none transition focus:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-950" />
                    </label>
                  </div>

                  <div className="mt-6">
                    <p className="mb-3 text-sm font-black text-zinc-700 dark:text-zinc-200">{text.preview}</p>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-zinc-950 px-5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-white dark:text-zinc-950">
                        <Camera size={16} aria-hidden="true" />
                        {text.avatar}
                        <input type="file" accept="image/*" onChange={chooseAvatar} className="sr-only" />
                      </label>
                      <button type="button" onClick={() => setForm((current) => ({ ...current, avatarUrl: '' }))} className="min-h-12 rounded-2xl bg-zinc-100 px-5 text-sm font-black text-zinc-700 transition hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200">
                        {text.removeAvatar}
                      </button>
                      {Object.keys(avatarColors).map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setForm((current) => ({ ...current, avatarColor: color }))}
                          className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${avatarColors[color]} ring-2 ${form.avatarColor === color ? 'ring-zinc-950 dark:ring-white' : 'ring-transparent'}`}
                          aria-label={color}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={saveProfile} disabled={saving} className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-black text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 disabled:opacity-60">
                      <Save size={17} aria-hidden="true" />
                      {saving ? '...' : text.save}
                    </button>
                    <button type="button" onClick={logout} className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-50 text-sm font-black text-rose-700 transition hover:bg-rose-100">
                      <LogOut size={17} aria-hidden="true" />
                      {text.logout}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mx-auto flex min-h-full max-w-xl flex-col justify-center py-10">
                  <p className="text-sm font-black uppercase tracking-wide text-rose-600">{language === 'en' ? 'Welcome back' : 'Chào mừng trở lại'}</p>
                  <h3 className="mt-3 text-5xl font-black leading-none text-zinc-950 dark:text-white">{text.loginTitle}</h3>
                  <p className="mt-5 text-base font-semibold leading-7 text-zinc-500">{text.loginHelp}</p>
                  <button
                    type="button"
                    onClick={() => {
                      requestLogin('login');
                      setOpen(false);
                    }}
                    className="mt-8 inline-flex min-h-16 items-center justify-between rounded-2xl bg-gradient-to-r from-orange-400 to-rose-600 px-6 text-base font-black text-white shadow-2xl shadow-rose-500/25 transition hover:-translate-y-0.5"
                  >
                    <span>{text.login}</span>
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/18">
                      <LogIn size={20} aria-hidden="true" />
                    </span>
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
```

## frontend/src/features/settings/SettingsContext.jsx

```jsx
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { translate } from '../i18n/translations.js';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [language, setLanguage] = useState(() => localStorage.getItem('language') || 'vi');

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const value = useMemo(
    () => ({
      theme,
      language,
      t: (key, params) => translate(language, key, params),
      toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
      toggleLanguage: () => setLanguage((current) => (current === 'vi' ? 'en' : 'vi'))
    }),
    [theme, language]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return context;
}
```

## frontend/src/main.jsx

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App.jsx';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

## frontend/src/pages/admin/AdminPage.jsx

```jsx
import { BarChart3, Database, ShieldCheck, UsersRound } from 'lucide-react';

export function AdminPage({ stats, topics, customSets }) {
  const rows = [
    ['NgÆ°á»i dÃ¹ng hoáº¡t Ä‘á»™ng', '1,248', 'TÄƒng 18%'],
    ['Bá»™ tá»« public', customSets.length + 24, 'Äang kiá»ƒm duyá»‡t'],
    ['Tá»« há»‡ thá»‘ng', stats.totalWords, 'Oxford import'],
    ['Chá»§ Ä‘á»', topics.length, 'ÄÃ£ seed']
  ];

  return (
    <div className="page-enter space-y-6">
      <header>
        <p className="text-sm font-black uppercase tracking-wide text-zinc-600">Admin</p>
        <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-zinc-100 text-zinc-700">
            <ShieldCheck size={24} aria-hidden="true" />
          </span>
          Quáº£n trá»‹ há»‡ thá»‘ng
        </h2>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {rows.map(([label, value, note], index) => {
          const Icon = [UsersRound, Database, BarChart3, ShieldCheck][index];
          return (
            <div key={label} className="interactive-card glass-panel rounded-lg p-5">
              <Icon className="text-emerald-600" size={24} aria-hidden="true" />
              <p className="mt-4 text-sm font-bold text-zinc-500">{label}</p>
              <p className="mt-1 text-3xl font-black text-zinc-950">{value}</p>
              <p className="mt-2 text-xs font-bold text-emerald-700">{note}</p>
            </div>
          );
        })}
      </section>

      <section className="glass-panel overflow-hidden rounded-lg">
        <div className="border-b border-zinc-200 p-5">
          <h3 className="text-xl font-black text-zinc-950">Kiá»ƒm duyá»‡t bá»™ tá»« má»›i</h3>
        </div>
        <div className="divide-y divide-zinc-100">
          {customSets.map((set) => (
            <div key={set.id} className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1fr)_160px_180px] md:items-center">
              <div>
                <p className="font-black text-zinc-950">{set.title}</p>
                <p className="text-sm font-semibold text-zinc-500">{set.description}</p>
              </div>
              <span className="rounded-lg bg-sky-50 px-3 py-2 text-center text-sm font-black text-sky-700">
                {set.words.length} tá»«
              </span>
              <div className="flex gap-2">
                <button className="min-h-10 flex-1 rounded-lg bg-emerald-600 text-sm font-black text-white">Duyá»‡t</button>
                <button className="min-h-10 flex-1 rounded-lg bg-zinc-100 text-sm font-black text-zinc-700">áº¨n</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
```

## frontend/src/pages/coach/AiCoachPage.jsx

```jsx
import { Brain, Sparkles, Target } from 'lucide-react';

export function AiCoachPage({ stats }) {
  const weakTopic = stats.weakTopics[0]?.nameVi || 'Business';
  const plan = {
    newWords: stats.dueToday > 20 ? 5 : 10,
    reviewWords: Math.max(12, Math.min(stats.dueToday || 20, 30)),
    focusTopic: weakTopic,
    recommendations: [
      `Ã”n nhÃ³m ${weakTopic} trÆ°á»›c khi há»c tá»« má»›i.`,
      'Tá»« bá»‹ quÃªn nÃªn Ä‘Æ°á»£c Ä‘Æ°a vÃ o flashcard trong 24 giá» tá»›i.',
      'Chá»n má»™t khÃ´ng gian tháº­t Ä‘á»ƒ gáº¯n nhÃ£n cÃ¡c tá»« khÃ³ nhá»›.'
    ]
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">AI cÃ¡ nhÃ¢n hÃ³a</p>
        <h2 className="mt-1 text-3xl font-bold text-zinc-950">Káº¿ hoáº¡ch há»c hÃ´m nay</h2>
      </header>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-lg bg-emerald-100 text-emerald-700">
              <Brain size={28} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-zinc-950">Trá»£ lÃ½ há»c táº­p</h3>
              <p className="mt-1 text-sm font-medium text-zinc-500">
                ÄÃ£ há»c {stats.learnedWords} tá»«, Ä‘á»™ chÃ­nh xÃ¡c {stats.accuracy}%.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-emerald-50 px-4 py-3">
              <p className="text-2xl font-bold text-emerald-700">{plan.newWords}</p>
              <p className="text-xs font-bold text-emerald-700">Tá»« má»›i</p>
            </div>
            <div className="rounded-lg bg-amber-50 px-4 py-3">
              <p className="text-2xl font-bold text-amber-700">{plan.reviewWords}</p>
              <p className="text-xs font-bold text-amber-700">Tá»« Ã´n</p>
            </div>
            <div className="rounded-lg bg-sky-50 px-4 py-3">
              <p className="text-2xl font-bold text-sky-700">5</p>
              <p className="text-xs font-bold text-sky-700">Tá»« yáº¿u</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="text-emerald-600" size={22} aria-hidden="true" />
            <h3 className="text-xl font-bold text-zinc-950">Äá» xuáº¥t</h3>
          </div>
          <div className="space-y-3">
            {plan.recommendations.map((item) => (
              <div key={item} className="rounded-lg border border-zinc-100 bg-zinc-50 px-4 py-3 font-semibold text-zinc-700">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
          <div className="mb-4 flex items-center gap-2">
            <Target className="text-rose-600" size={22} aria-hidden="true" />
            <h3 className="text-xl font-bold text-zinc-950">Táº­p trung</h3>
          </div>
          <div className="rounded-lg bg-rose-50 p-4">
            <p className="text-sm font-bold uppercase tracking-wide text-rose-700">Chá»§ Ä‘á» yáº¿u</p>
            <p className="mt-2 text-2xl font-bold text-rose-700">{plan.focusTopic}</p>
          </div>
          <div className="mt-4 rounded-lg bg-zinc-50 p-4">
            <p className="text-sm font-bold text-zinc-500">Nhá»‹p Ã´n</p>
            <p className="mt-2 text-base font-semibold text-zinc-950">NgÃ y 1 â†’ NgÃ y 2 â†’ NgÃ y 5 â†’ NgÃ y 12 â†’ NgÃ y 30</p>
          </div>
        </section>
      </div>
    </div>
  );
}
```

## frontend/src/pages/coach/AiCoachProactivePage.jsx

```jsx
import { Brain, CalendarClock, CheckCircle2, Flame, Sparkles, Target, TimerReset } from 'lucide-react';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { cleanText } from '../../utils/text.js';

export function AiCoachProactivePage({ stats, setView }) {
  const { t } = useSettings();
  const weakTopic = cleanText(stats.weakTopics?.[0]?.nameVi || stats.weakTopics?.[0]?.name || 'Business');
  const plan = {
    newWords: stats.dueToday > 20 ? 5 : 10,
    reviewWords: Math.max(12, Math.min(stats.dueToday || 20, 30)),
    weakWords: Math.max(5, stats.weakTopics?.[0]?.count || 5),
    focusTopic: weakTopic
  };

  const actions = [
    {
      icon: TimerReset,
      title: t('coach.reviewFirst'),
      detail: t('coach.reviewFirstDetail', { due: stats.dueToday, review: plan.reviewWords }),
      view: 'review'
    },
    {
      icon: Target,
      title: t('coach.weakFocus'),
      detail: t('coach.weakFocusDetail', { topic: plan.focusTopic }),
      view: 'study'
    },
    {
      icon: Flame,
      title: t('coach.contextMemory'),
      detail: t('coach.contextMemoryDetail'),
      view: 'palace'
    },
    {
      icon: CheckCircle2,
      title: t('coach.speakingAction'),
      detail: t('coach.speakingActionDetail'),
      view: 'speaking'
    }
  ];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-black uppercase tracking-wide text-emerald-700">{t('coach.eyebrow')}</p>
        <h2 className="mt-1 text-3xl font-black text-zinc-950 dark:text-white">{t('coach.title')}</h2>
        <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">{t('coach.subtitle')}</p>
      </header>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-lg bg-emerald-100 text-emerald-700">
              <Brain size={28} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-xl font-black text-zinc-950 dark:text-white">{t('coach.assistant')}</h3>
              <p className="mt-1 text-sm font-semibold text-zinc-500">
                {t('coach.summary', { learned: stats.learnedWords, accuracy: stats.accuracy, total: stats.totalWords })}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-emerald-50 px-4 py-3">
              <p className="text-2xl font-black text-emerald-700">{plan.newWords}</p>
              <p className="text-xs font-black text-emerald-700">{t('common.newWords')}</p>
            </div>
            <div className="rounded-lg bg-amber-50 px-4 py-3">
              <p className="text-2xl font-black text-amber-700">{plan.reviewWords}</p>
              <p className="text-xs font-black text-amber-700">{t('common.reviewWords')}</p>
            </div>
            <div className="rounded-lg bg-sky-50 px-4 py-3">
              <p className="text-2xl font-black text-sky-700">{plan.weakWords}</p>
              <p className="text-xs font-black text-sky-700">{t('common.weakWords')}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="text-emerald-600" size={22} aria-hidden="true" />
            <h3 className="text-xl font-black text-zinc-950 dark:text-white">{t('coach.actionsTitle')}</h3>
          </div>
          <div className="space-y-3">
            {actions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setView?.(item.view)}
                  className="flex w-full gap-3 rounded-lg border border-zinc-100 bg-zinc-50 px-4 py-4 text-left transition hover:border-emerald-200 hover:bg-emerald-50 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-emerald-700 shadow-sm">
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-black text-zinc-950 dark:text-white">{item.title}</span>
                    <span className="mt-1 block text-sm font-semibold leading-6 text-zinc-600 dark:text-zinc-300">{item.detail}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft dark:border-zinc-800 dark:bg-zinc-950">
            <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950 dark:text-white">
              <CalendarClock className="text-sky-600" size={20} aria-hidden="true" />
              {t('coach.schedule')}
            </h3>
            <div className="mt-4 space-y-3 text-sm font-bold text-zinc-700 dark:text-zinc-300">
              <p>{t('coach.scheduleReview')}</p>
              <p>{t('coach.scheduleNew', { count: plan.newWords })}</p>
              <p>{t('coach.scheduleSpeaking')}</p>
              <p>{t('coach.schedulePalace')}</p>
            </div>
          </section>

          <section className="rounded-lg border border-rose-100 bg-rose-50 p-5">
            <h3 className="text-lg font-black text-rose-700">{t('coach.warning')}</h3>
            <p className="mt-2 text-sm font-bold leading-6 text-rose-700">
              {t('coach.warningText', { topic: plan.focusTopic })}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
```

## frontend/src/pages/community/CommunityLivePage.jsx

```jsx
import { Heart, MessageCircle, Plus, Trophy, UsersRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api.js';

function getInitial(name = 'U') {
  return name.trim().charAt(0).toUpperCase() || 'U';
}

export function CommunityLivePage() {
  const [posts, setPosts] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [error, setError] = useState('');

  async function loadCommunity() {
    try {
      const [postData, leaderboardData] = await Promise.all([
        apiRequest('/community/posts'),
        apiRequest('/community/leaderboard')
      ]);
      setPosts(postData.posts || []);
      setLeaderboard(leaderboardData.entries || []);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    loadCommunity();
  }, []);

  async function toggleLike(postId) {
    try {
      const result = await apiRequest(`/community/posts/${postId}/reactions`, {
        method: 'POST',
        body: JSON.stringify({ reaction: 'like' })
      });

      setPosts((current) =>
        current.map((post) =>
          post._id === postId ? { ...post, likeCount: result.likeCount, likedByMe: result.liked } : post
        )
      );
    } catch (likeError) {
      setError(likeError.message);
    }
  }

  return (
    <div className="page-enter space-y-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">Community</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <UsersRound size={24} aria-hidden="true" />
            </span>
            Cá»™ng Ä‘á»“ng há»c táº­p
          </h2>
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">
            BÃ i chia sáº», bÃ¬nh luáº­n, lÆ°á»£t tim vÃ  báº£ng xáº¿p háº¡ng Ä‘Æ°á»£c láº¥y trá»±c tiáº¿p tá»« MongoDB.
          </p>
        </div>
        <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-black text-white">
          <Plus size={18} aria-hidden="true" />
          ÄÄƒng chia sáº»
        </button>
      </header>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">{error}</div>}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-4">
          {posts.map((post) => (
            <article key={post._id} className="interactive-card glass-panel rounded-lg p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-sky-100 to-emerald-100 font-black text-sky-700">
                  {getInitial(post.author?.name)}
                </div>
                <div>
                  <p className="font-black text-zinc-950">{post.author?.name || 'Learner'}</p>
                  <p className="text-xs font-bold text-emerald-700">{post.type} Â· {post.tags?.slice(0, 2).join(', ')}</p>
                </div>
              </div>

              <h3 className="mt-4 text-xl font-black text-zinc-950">{post.title}</h3>
              <p className="mt-2 text-base font-semibold leading-7 text-zinc-700">{post.content}</p>

              {post.linkedSet && (
                <div className="mt-4 rounded-lg border border-sky-100 bg-sky-50 p-3">
                  <p className="text-sm font-black text-sky-800">{post.linkedSet.title}</p>
                  <p className="text-xs font-bold text-sky-700">{post.linkedSet.wordCount} tá»« Â· {post.linkedSet.visibility}</p>
                </div>
              )}

              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => toggleLike(post._id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-bold ${
                    post.likedByMe ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  <Heart size={16} fill={post.likedByMe ? 'currentColor' : 'none'} aria-hidden="true" />
                  {post.likeCount}
                </button>
                <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-2 text-sm font-bold text-sky-700">
                  <MessageCircle size={16} aria-hidden="true" />
                  {post.commentCount}
                </span>
              </div>

              {post.commentsPreview?.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-zinc-100 pt-4">
                  {post.commentsPreview.map((comment) => (
                    <div key={comment._id} className="rounded-lg bg-white px-3 py-2 text-sm shadow-sm">
                      <span className="font-black text-zinc-950">{comment.author?.name}: </span>
                      <span className="font-semibold text-zinc-600">{comment.content}</span>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </section>

        <aside className="space-y-4">
          <section className="glass-panel rounded-lg p-5">
            <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950">
              <Trophy className="text-amber-500" size={20} aria-hidden="true" />
              Báº£ng xáº¿p háº¡ng tuáº§n
            </h3>
            <div className="mt-4 space-y-3">
              {leaderboard.map((entry) => (
                <div key={entry._id} className="flex items-center justify-between rounded-lg bg-white px-3 py-3 shadow-sm">
                  <span className="font-black text-zinc-950">{entry.rank}. {entry.user?.name}</span>
                  <span className="text-sm font-black text-emerald-700">{entry.xp} XP</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
```

## frontend/src/pages/community/CommunityPage.jsx

```jsx
import { Heart, MessageCircle, Plus, Trophy, UsersRound } from 'lucide-react';

const posts = [
  {
    name: 'Minh Anh',
    badge: '12 ngÃ y streak',
    text: 'MÃ¬nh vá»«a táº¡o bá»™ tá»« "Airport survival" cho ngÆ°á»i má»›i Ä‘i du lá»‹ch.',
    likes: 128,
    comments: 16
  },
  {
    name: 'HoÃ ng Nam',
    badge: 'Top reviewer',
    text: 'Tip: tá»« nÃ o hay quÃªn thÃ¬ Ä‘Æ°a vÃ o Memory Palace 3D, nhá»› lÃ¢u hÆ¡n háº³n.',
    likes: 96,
    comments: 9
  },
  {
    name: 'Linh Tran',
    badge: 'Speaking club',
    text: 'Tá»‘i nay cÃ³ phÃ²ng luyá»‡n nÃ³i chá»§ Ä‘á» interview, ai tham gia khÃ´ng?',
    likes: 154,
    comments: 21
  }
];

export function CommunityPage() {
  return (
    <div className="page-enter space-y-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">Community</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <UsersRound size={24} aria-hidden="true" />
            </span>
            Cá»™ng Ä‘á»“ng há»c táº­p
          </h2>
        </div>
        <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-black text-white">
          <Plus size={18} aria-hidden="true" />
          ÄÄƒng chia sáº»
        </button>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-4">
          {posts.map((post) => (
            <article key={post.name} className="interactive-card glass-panel rounded-lg p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-sky-100 to-emerald-100 font-black text-sky-700">
                  {post.name.charAt(0)}
                </div>
                <div>
                  <p className="font-black text-zinc-950">{post.name}</p>
                  <p className="text-xs font-bold text-emerald-700">{post.badge}</p>
                </div>
              </div>
              <p className="mt-4 text-base font-semibold leading-7 text-zinc-700">{post.text}</p>
              <div className="mt-4 flex gap-3">
                <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700">
                  <Heart size={16} aria-hidden="true" />
                  {post.likes}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-2 text-sm font-bold text-sky-700">
                  <MessageCircle size={16} aria-hidden="true" />
                  {post.comments}
                </span>
              </div>
            </article>
          ))}
        </section>

        <aside className="space-y-4">
          <section className="glass-panel rounded-lg p-5">
            <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950">
              <Trophy className="text-amber-500" size={20} aria-hidden="true" />
              Báº£ng xáº¿p háº¡ng tuáº§n
            </h3>
            <div className="mt-4 space-y-3">
              {['Anh Khoa', 'Mai Chi', 'Quang Huy', 'Thanh Vy'].map((name, index) => (
                <div key={name} className="flex items-center justify-between rounded-lg bg-white px-3 py-3 shadow-sm">
                  <span className="font-black text-zinc-950">{index + 1}. {name}</span>
                  <span className="text-sm font-black text-emerald-700">{980 - index * 120} XP</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
```

## frontend/src/pages/community/CommunitySocialPage.jsx

```jsx
import { Heart, MessageCircle, Plus, Reply, Send, UserRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

const avatarColors = {
  emerald: 'from-emerald-200 to-sky-200 text-emerald-800',
  amber: 'from-amber-200 to-rose-200 text-amber-900',
  violet: 'from-violet-200 to-sky-200 text-violet-800',
  zinc: 'from-zinc-200 to-zinc-400 text-zinc-900'
};

const profileCopy = {
  vi: {
    title: 'Há»“ sÆ¡ ngÆ°á»i há»c',
    subtitle: 'ThÃ´ng tin cÃ´ng khai trong cá»™ng Ä‘á»“ng',
    bio: 'Giá»›i thiá»‡u',
    goal: 'Má»¥c tiÃªu',
    level: 'TrÃ¬nh Ä‘á»™',
    joined: 'Tham gia',
    defaultBio: 'NgÆ°á»i há»c chÆ°a cáº­p nháº­t giá»›i thiá»‡u.',
    defaultGoal: 'Äang xÃ¢y dá»±ng thÃ³i quen há»c tá»« vá»±ng má»—i ngÃ y.',
    words: 'Tá»« Ä‘Ã£ há»c',
    accuracy: 'ChÃ­nh xÃ¡c'
  },
  en: {
    title: 'Learner profile',
    subtitle: 'Public community information',
    bio: 'Bio',
    goal: 'Goal',
    level: 'Level',
    joined: 'Joined',
    defaultBio: 'This learner has not added a bio yet.',
    defaultGoal: 'Building a daily vocabulary habit.',
    words: 'Learned words',
    accuracy: 'Accuracy'
  }
};

function initial(name = 'U') {
  return name.trim().charAt(0).toUpperCase() || 'U';
}

function UserAvatar({ user, size = 'md', className = '' }) {
  const sizeClass = {
    sm: 'h-9 w-9 text-sm',
    md: 'h-12 w-12 text-base',
    lg: 'h-20 w-20 text-3xl'
  }[size];
  const colorClass = avatarColors[user?.avatarColor] || avatarColors.emerald;

  return (
    <div className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br ${colorClass} font-black ${sizeClass} ${className}`}>
      {user?.avatarUrl ? <img src={user.avatarUrl} alt={cleanText(user.name) || 'Learner'} className="h-full w-full object-cover" /> : initial(user?.name)}
    </div>
  );
}

function groupReplies(comments) {
  const roots = [];
  const byId = new Map();

  comments.forEach((comment) => byId.set(comment._id, { ...comment, replies: [] }));
  comments.forEach((comment) => {
    const item = byId.get(comment._id);
    if (comment.parent && byId.has(comment.parent)) {
      byId.get(comment.parent).replies.push(item);
    } else {
      roots.push(item);
    }
  });

  return roots;
}

function UserProfileModal({ user, onClose, t, language }) {
  if (!user) return null;
  const text = profileCopy[language] || profileCopy.vi;
  const joinedDate = user.createdAt
    ? new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'vi-VN', { month: 'short', year: 'numeric' }).format(new Date(user.createdAt))
    : '--';

  return (
    <div className="fixed inset-0 z-50 isolate grid place-items-center bg-zinc-950/55 p-4 backdrop-blur-sm">
      <button type="button" aria-label="Close learner profile" onClick={onClose} className="absolute inset-0 cursor-default" />
      <div className="profile-card-mini relative z-10 w-full max-w-xl overflow-hidden rounded-[22px] bg-white shadow-2xl ring-1 ring-white/70 dark:bg-zinc-900 dark:ring-zinc-800">
        <button onClick={onClose} className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-2xl bg-zinc-100 text-zinc-600 transition hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200">
          <X size={18} aria-hidden="true" />
        </button>

        <div className="relative overflow-hidden bg-[#22061a] px-6 pb-16 pt-7 text-white">
          <div className="pointer-events-none absolute -left-16 -top-20 h-44 w-44 rounded-full bg-rose-500/20 blur-3xl" />
          <div className="pointer-events-none absolute right-[-3rem] top-[-4rem] h-44 w-44 rounded-full border border-white/10" />
          <p className="relative z-10 text-xs font-black uppercase tracking-wide text-emerald-200">{text.title}</p>
          <p className="relative z-10 mt-1 text-sm font-semibold text-zinc-300">{text.subtitle}</p>
        </div>

        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <UserAvatar user={user} size="lg" className="ring-4 ring-white dark:ring-zinc-900" />
              <div className="pb-1">
                <h3 className="text-2xl font-black text-zinc-950 dark:text-white">{cleanText(user.name) || t('community.learner')}</h3>
                <p className="mt-1 text-sm font-bold text-zinc-500">{cleanText(user.email)}</p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">
              <UserRound size={16} aria-hidden="true" />
              {text.level}: {cleanText(user.level) || 'A2'}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-2xl font-black text-emerald-700">12</p>
              <p className="text-xs font-black uppercase text-emerald-700">{t('common.streak')}</p>
            </div>
            <div className="rounded-2xl bg-sky-50 p-4">
              <p className="text-2xl font-black text-sky-700">620</p>
              <p className="text-xs font-black uppercase text-sky-700">{text.words}</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="text-2xl font-black text-amber-700">78%</p>
              <p className="text-xs font-black uppercase text-amber-700">{text.accuracy}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <p className="text-xs font-black uppercase text-zinc-400">{text.bio}</p>
              <p className="mt-2 text-sm font-semibold leading-6 text-zinc-700 dark:text-zinc-200">{cleanText(user.bio) || text.defaultBio}</p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <p className="text-xs font-black uppercase text-zinc-400">{text.goal}</p>
              <p className="mt-2 text-sm font-semibold leading-6 text-zinc-700 dark:text-zinc-200">{cleanText(user.goal) || text.defaultGoal}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-zinc-100 px-3 py-2 text-xs font-black text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {text.joined}: {joinedDate}
            </span>
            <span className="rounded-full bg-violet-50 px-3 py-2 text-xs font-black text-violet-700">Community Learner</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CommentItem({ comment, onReply, onProfile, t }) {
  const [replying, setReplying] = useState(false);
  const [content, setContent] = useState('');

  async function submitReply() {
    if (!content.trim()) return;
    await onReply(comment._id, content);
    setContent('');
    setReplying(false);
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button onClick={() => onProfile(comment.author)} className="rounded-full transition hover:-translate-y-0.5 hover:shadow-md">
          <UserAvatar user={comment.author} size="sm" />
        </button>
        <div className="flex-1">
          <div className="rounded-lg bg-zinc-100 px-3 py-2 dark:bg-zinc-900">
            <button onClick={() => onProfile(comment.author)} className="text-sm font-black text-zinc-950 dark:text-white">
              {cleanText(comment.author?.name)}
            </button>
            <p className="text-sm font-semibold leading-6 text-zinc-700 dark:text-zinc-200">{cleanText(comment.content)}</p>
          </div>
          <button onClick={() => setReplying((current) => !current)} className="mt-1 inline-flex items-center gap-1 text-xs font-black text-zinc-500 hover:text-emerald-700">
            <Reply size={13} aria-hidden="true" />
            {t('common.reply')}
          </button>
        </div>
      </div>

      {replying && (
        <div className="ml-11 flex gap-2">
          <input
            value={content}
            onChange={(event) => setContent(event.target.value)}
            className="min-h-10 flex-1 rounded-lg border border-zinc-200 px-3 text-sm font-semibold outline-none dark:bg-zinc-950"
            placeholder={t('community.replyPlaceholder')}
          />
          <button onClick={submitReply} className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-600 text-white">
            <Send size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {comment.replies?.length > 0 && (
        <div className="ml-11 space-y-2">
          {comment.replies.map((reply) => (
            <CommentItem key={reply._id} comment={reply} onReply={onReply} onProfile={onProfile} t={t} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CommunitySocialPage() {
  const { isAuthenticated, requestLogin } = useAuth();
  const { t, language } = useSettings();
  const [posts, setPosts] = useState([]);
  const [expandedPostId, setExpandedPostId] = useState(null);
  const [comments, setComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [postFormOpen, setPostFormOpen] = useState(false);
  const [postForm, setPostForm] = useState({ title: '', content: '', type: 'tip' });
  const [profileUser, setProfileUser] = useState(null);
  const [error, setError] = useState('');

  async function loadPosts() {
    const postData = await apiRequest('/community/posts');
    setPosts(postData.posts || []);
  }

  useEffect(() => {
    loadPosts().catch((loadError) => setError(loadError.message));
  }, []);

  async function requireUserAction(action) {
    if (!isAuthenticated) {
      requestLogin('login');
      return;
    }
    await action();
  }

  async function toggleLike(postId) {
    await requireUserAction(async () => {
      const result = await apiRequest(`/community/posts/${postId}/reactions`, {
        method: 'POST',
        body: JSON.stringify({ reaction: 'like' })
      });
      setPosts((current) => current.map((post) => (post._id === postId ? { ...post, likeCount: result.likeCount, likedByMe: result.liked } : post)));
    });
  }

  async function loadComments(postId) {
    const data = await apiRequest(`/community/posts/${postId}/comments`);
    setComments((current) => ({ ...current, [postId]: groupReplies(data.comments || []) }));
    setExpandedPostId(postId);
  }

  async function addComment(postId, parent = null, text = null) {
    await requireUserAction(async () => {
      const content = text ?? commentDrafts[postId];
      if (!content?.trim()) return;
      await apiRequest(`/community/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: content.trim(), parent })
      });
      setCommentDrafts((current) => ({ ...current, [postId]: '' }));
      await loadComments(postId);
      await loadPosts();
    });
  }

  async function createPost() {
    await requireUserAction(async () => {
      if (!postForm.title.trim() || !postForm.content.trim()) return;
      await apiRequest('/community/posts', {
        method: 'POST',
        body: JSON.stringify({
          ...postForm,
          tags: ['community']
        })
      });
      setPostForm({ title: '', content: '', type: 'tip' });
      setPostFormOpen(false);
      await loadPosts();
    });
  }

  return (
    <div className="page-enter mx-auto max-w-4xl space-y-5">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">{t('community.eyebrow')}</p>
          <h2 className="text-3xl font-black text-zinc-950 dark:text-white">{t('community.title')}</h2>
          <p className="mt-2 text-sm font-semibold text-zinc-500">{t('community.subtitle')}</p>
        </div>
        <button onClick={() => (isAuthenticated ? setPostFormOpen((current) => !current) : requestLogin('login'))} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-black text-white">
          <Plus size={18} aria-hidden="true" />
          {t('community.share')}
        </button>
      </header>

      {error && <div className="rounded-lg bg-rose-50 p-3 text-sm font-bold text-rose-700">{error}</div>}

      {postFormOpen && (
        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft dark:border-zinc-800 dark:bg-zinc-950">
          <input
            value={postForm.title}
            onChange={(event) => setPostForm((current) => ({ ...current, title: event.target.value }))}
            className="min-h-11 w-full rounded-lg border border-zinc-200 px-3 font-bold outline-none dark:bg-zinc-900"
            placeholder={t('community.titlePlaceholder')}
          />
          <textarea
            value={postForm.content}
            onChange={(event) => setPostForm((current) => ({ ...current, content: event.target.value }))}
            className="mt-3 min-h-28 w-full resize-none rounded-lg border border-zinc-200 p-3 font-semibold outline-none dark:bg-zinc-900"
            placeholder={t('community.contentPlaceholder')}
          />
          <button onClick={createPost} className="mt-3 min-h-11 rounded-lg bg-zinc-950 px-5 text-sm font-black text-white">
            {t('common.publish')}
          </button>
        </section>
      )}

      {posts.map((post) => (
        <article key={post._id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-3">
            <button onClick={() => setProfileUser(post.author)} className="rounded-full transition hover:-translate-y-0.5 hover:shadow-md">
              <UserAvatar user={post.author} size="md" />
            </button>
            <div>
              <button onClick={() => setProfileUser(post.author)} className="font-black text-zinc-950 dark:text-white">
                {cleanText(post.author?.name) || t('community.learner')}
              </button>
              <p className="text-xs font-bold text-emerald-700">{cleanText(post.type)} Â· {post.tags?.slice(0, 2).map(cleanText).join(', ')}</p>
            </div>
          </div>

          <h3 className="mt-4 text-xl font-black text-zinc-950 dark:text-white">{cleanText(post.title)}</h3>
          <p className="mt-2 text-base font-semibold leading-7 text-zinc-700 dark:text-zinc-200">{cleanText(post.content)}</p>

          <div className="mt-4 flex gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <button onClick={() => toggleLike(post._id)} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-black ${post.likedByMe ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'}`}>
              <Heart size={16} fill={post.likedByMe ? 'currentColor' : 'none'} aria-hidden="true" />
              {post.likeCount}
            </button>
            <button onClick={() => (expandedPostId === post._id ? setExpandedPostId(null) : loadComments(post._id))} className="inline-flex items-center gap-2 rounded-lg bg-sky-50 px-3 py-2 text-sm font-black text-sky-700">
              <MessageCircle size={16} aria-hidden="true" />
              {post.commentCount}
            </button>
          </div>

          {expandedPostId === post._id && (
            <div className="mt-4 space-y-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
              <div className="flex gap-2">
                <input
                  value={commentDrafts[post._id] || ''}
                  onChange={(event) => setCommentDrafts((current) => ({ ...current, [post._id]: event.target.value }))}
                  className="min-h-11 flex-1 rounded-lg border border-zinc-200 px-3 text-sm font-semibold outline-none dark:bg-zinc-900"
                  placeholder={t('community.commentPlaceholder')}
                />
                <button onClick={() => addComment(post._id)} className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-600 text-white">
                  <Send size={17} aria-hidden="true" />
                </button>
              </div>

              {(comments[post._id] || []).map((comment) => (
                <CommentItem
                  key={comment._id}
                  comment={comment}
                  onProfile={setProfileUser}
                  onReply={(parentId, text) => addComment(post._id, parentId, text)}
                  t={t}
                />
              ))}
            </div>
          )}
        </article>
      ))}

      <UserProfileModal user={profileUser} onClose={() => setProfileUser(null)} t={t} language={language} />
    </div>
  );
}
```

## frontend/src/pages/conversation/AiConversationLivePage.jsx

```jsx
import { Bot, Mic2, Send, Sparkles, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api.js';

const starters = [
  'Can you help me introduce myself?',
  'Ask me questions about my job.',
  'Correct my grammar gently.'
];

export function AiConversationLivePage() {
  const [session, setSession] = useState(null);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadSession() {
      try {
        const data = await apiRequest('/conversations/sessions');
        if (data.sessions?.[0]) {
          setSession(data.sessions[0]);
          return;
        }

        const created = await apiRequest('/conversations/sessions', {
          method: 'POST',
          body: JSON.stringify({ title: 'Self introduction practice' })
        });
        setSession(created.session);
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadSession();
  }, []);

  async function sendMessage() {
    if (!input.trim() || !session?._id) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest(`/conversations/sessions/${session._id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: input.trim() })
      });
      setSession(result.session);
      setInput('');
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-enter grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="glass-panel overflow-hidden rounded-lg">
        <header className="border-b border-zinc-200/80 p-5">
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">AI Conversation</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <Bot size={24} aria-hidden="true" />
            </span>
            Há»™i thoáº¡i AI
          </h2>
          {error && <p className="mt-2 text-sm font-bold text-rose-600">{error}</p>}
        </header>

        <div className="h-[560px] space-y-4 overflow-y-auto bg-gradient-to-b from-white to-zinc-50 p-5">
          {(session?.messages || []).map((message, index) => (
            <div key={`${message.role}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[78%] rounded-lg px-4 py-3 shadow-sm ${
                  message.role === 'user' ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-800 ring-1 ring-zinc-200'
                }`}
              >
                <p className="text-sm font-semibold leading-6">{message.text}</p>
                {message.feedbackVi && <p className="mt-2 text-xs font-bold text-emerald-700">{message.feedbackVi}</p>}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-zinc-200 bg-white p-4">
          <div className="flex gap-2">
            <button className="grid h-12 w-12 place-items-center rounded-lg bg-sky-50 text-sky-700">
              <Mic2 size={20} aria-hidden="true" />
            </button>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
              className="min-h-12 flex-1 rounded-lg border border-zinc-200 px-4 font-semibold outline-none focus:border-emerald-300"
              placeholder="Nháº­p cÃ¢u tráº£ lá»i tiáº¿ng Anh..."
            />
            <button
              type="button"
              onClick={sendMessage}
              disabled={loading}
              className="grid h-12 w-12 place-items-center rounded-lg bg-emerald-600 text-white disabled:opacity-60"
            >
              <Send size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="glass-panel rounded-lg p-5">
          <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950">
            <Sparkles className="text-amber-500" size={20} aria-hidden="true" />
            Gá»£i Ã½ pháº£n xáº¡
          </h3>
          <div className="mt-4 space-y-2">
            {starters.map((item) => (
              <button
                key={item}
                onClick={() => setInput(item)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-3 text-left text-sm font-bold text-zinc-700 transition hover:border-emerald-200 hover:bg-emerald-50"
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="glass-panel rounded-lg p-5">
          <h3 className="text-lg font-black text-zinc-950">Cháº¥m nhanh</h3>
          <div className="mt-4 space-y-3">
            {[
              ['Pronunciation', session?.metrics?.pronunciation || 0],
              ['Grammar', session?.metrics?.grammar || 0],
              ['Fluency', session?.metrics?.fluency || 0]
            ].map(([label, value]) => (
              <div key={label}>
                <div className="flex justify-between text-sm font-bold text-zinc-600">
                  <span>{label}</span>
                  <span>{value}%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-zinc-100">
                  <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <button className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 font-black text-white">
          <Volume2 size={18} aria-hidden="true" />
          Nghe láº¡i há»™i thoáº¡i
        </button>
      </aside>
    </div>
  );
}
```

## frontend/src/pages/conversation/AiConversationPage.jsx

```jsx
import { Bot, Mic2, Send, Sparkles, Volume2 } from 'lucide-react';
import { useState } from 'react';

const starters = [
  'Can you help me introduce myself?',
  'Ask me questions about my job.',
  'Correct my pronunciation gently.'
];

export function AiConversationPage() {
  const [messages, setMessages] = useState([
    { from: 'ai', text: 'Hi! I am Emma. Let us practice a natural self-introduction.' },
    { from: 'user', text: 'Hi Emma, I want to improve my speaking confidence.' },
    { from: 'ai', text: 'Great. Try: â€œI am currently learning English to communicate at work.â€' }
  ]);
  const [input, setInput] = useState('');

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages((current) => [
      ...current,
      { from: 'user', text: input.trim() },
      { from: 'ai', text: 'Nice sentence. I would make it a little smoother and ask one follow-up question.' }
    ]);
    setInput('');
  };

  return (
    <div className="page-enter grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="glass-panel overflow-hidden rounded-lg">
        <header className="border-b border-zinc-200/80 p-5">
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">AI Conversation</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <Bot size={24} aria-hidden="true" />
            </span>
            Há»™i thoáº¡i AI
          </h2>
        </header>

        <div className="h-[560px] space-y-4 overflow-y-auto bg-gradient-to-b from-white to-zinc-50 p-5">
          {messages.map((message, index) => (
            <div key={`${message.from}-${index}`} className={`flex ${message.from === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[78%] rounded-lg px-4 py-3 shadow-sm ${
                  message.from === 'user' ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-800 ring-1 ring-zinc-200'
                }`}
              >
                <p className="text-sm font-semibold leading-6">{message.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-zinc-200 bg-white p-4">
          <div className="flex gap-2">
            <button className="grid h-12 w-12 place-items-center rounded-lg bg-sky-50 text-sky-700">
              <Mic2 size={20} aria-hidden="true" />
            </button>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
              className="min-h-12 flex-1 rounded-lg border border-zinc-200 px-4 font-semibold outline-none focus:border-emerald-300"
              placeholder="Nháº­p cÃ¢u tráº£ lá»i tiáº¿ng Anh..."
            />
            <button onClick={sendMessage} className="grid h-12 w-12 place-items-center rounded-lg bg-emerald-600 text-white">
              <Send size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="glass-panel rounded-lg p-5">
          <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950">
            <Sparkles className="text-amber-500" size={20} aria-hidden="true" />
            Gá»£i Ã½ pháº£n xáº¡
          </h3>
          <div className="mt-4 space-y-2">
            {starters.map((item) => (
              <button
                key={item}
                onClick={() => setInput(item)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-3 text-left text-sm font-bold text-zinc-700 transition hover:border-emerald-200 hover:bg-emerald-50"
              >
                {item}
              </button>
            ))}
          </div>
        </section>
        <section className="glass-panel rounded-lg p-5">
          <h3 className="text-lg font-black text-zinc-950">Cháº¥m nhanh</h3>
          <div className="mt-4 space-y-3">
            {[
              ['Pronunciation', 82],
              ['Grammar', 76],
              ['Fluency', 68]
            ].map(([label, value]) => (
              <div key={label}>
                <div className="flex justify-between text-sm font-bold text-zinc-600">
                  <span>{label}</span>
                  <span>{value}%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-zinc-100">
                  <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
        <button className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 font-black text-white">
          <Volume2 size={18} aria-hidden="true" />
          Nghe láº¡i há»™i thoáº¡i
        </button>
      </aside>
    </div>
  );
}
```

## frontend/src/pages/conversation/AiConversationSpeechPage.jsx

```jsx
import { Bot, Mic, Plus, Send, Square, Sparkles, Trash2, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { speakMany, speakText, stopSpeaking } from '../../services/speechService.js';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

const starters = [
  'Can you help me introduce myself?',
  'Ask me questions about my job.',
  'Correct my grammar gently.'
];

export function AiConversationSpeechPage() {
  const { language, t } = useSettings();
  const [session, setSession] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const { listening, speechError, toggle, stop } = useSpeechRecognition({ language, onResult: setInput });

  async function loadSessions() {
    const data = await apiRequest('/conversations/sessions');
    const nextSessions = data.sessions || [];
    setSessions(nextSessions);
    return nextSessions;
  }

  async function createSession() {
    const created = await apiRequest('/conversations/sessions', {
      method: 'POST',
      body: JSON.stringify({ title: 'Self introduction practice' })
    });
    setSession(created.session);
    setSessions((current) => [created.session, ...current]);
  }

  useEffect(() => {
    async function init() {
      try {
        const nextSessions = await loadSessions();
        if (nextSessions[0]) {
          setSession(nextSessions[0]);
        } else {
          await createSession();
        }
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    init();
  }, []);

  function playText(text) {
    speakText(text, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false)
    });
  }

  function stopAudio() {
    stopSpeaking();
    setSpeaking(false);
  }

  async function sendMessage() {
    if (!input.trim() || !session?._id) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest(`/conversations/sessions/${session._id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: input.trim() })
      });
      setSession(result.session);
      setSessions((current) => current.map((item) => (item._id === result.session._id ? result.session : item)));
      const lastAi = [...(result.session.messages || [])].reverse().find((message) => message.role === 'ai');
      if (lastAi?.text) playText(lastAi.text);
      setInput('');
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteSession(sessionId) {
    await apiRequest(`/conversations/sessions/${sessionId}`, { method: 'DELETE' });
    const nextSessions = sessions.filter((item) => item._id !== sessionId);
    setSessions(nextSessions);
    if (session?._id === sessionId) {
      setSession(nextSessions[0] || null);
    }
  }

  return (
    <div className="page-enter grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="glass-panel overflow-hidden rounded-lg">
        <header className="border-b border-zinc-200/80 p-5 dark:border-zinc-800">
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">{t('conversation.eyebrow')}</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950 dark:text-white">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <Bot size={24} aria-hidden="true" />
            </span>
            {t('conversation.title')}
          </h2>
          {(error || speechError) && <p className="mt-2 text-sm font-bold text-rose-600">{error || speechError}</p>}
        </header>

        <div className="h-[560px] space-y-4 overflow-y-auto bg-gradient-to-b from-white to-zinc-50 p-5 dark:from-zinc-950 dark:to-zinc-900">
          {(session?.messages || []).map((message, index) => (
            <div key={`${message.role}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[78%] rounded-lg px-4 py-3 shadow-sm ${
                message.role === 'user' ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950' : 'bg-white text-zinc-800 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:text-zinc-100 dark:ring-zinc-800'
              }`}>
                <div className="flex items-start gap-2">
                  <p className="text-sm font-semibold leading-6">{cleanText(message.text)}</p>
                  <button type="button" onClick={() => (speaking ? stopAudio() : playText(message.text))} className="mt-1 shrink-0 text-emerald-700" title={speaking ? 'Stop' : t('common.listenAgain')}>
                    {speaking ? <Square size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
                  </button>
                </div>
                {message.feedbackVi && <p className="mt-2 text-xs font-bold text-emerald-700">{cleanText(message.feedbackVi)}</p>}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex gap-2">
            <button onClick={listening ? stop : toggle} className={`grid h-12 w-12 place-items-center rounded-lg text-white ${listening ? 'bg-rose-600' : 'bg-sky-600'}`}>
              {listening ? <Square size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
            </button>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
              className="min-h-12 flex-1 rounded-lg border border-zinc-200 px-4 font-semibold outline-none focus:border-emerald-300 dark:bg-zinc-900"
              placeholder={listening ? t('conversation.listening') : t('conversation.inputPlaceholder')}
            />
            <button type="button" onClick={sendMessage} disabled={loading} className="grid h-12 w-12 place-items-center rounded-lg bg-emerald-600 text-white disabled:opacity-60">
              <Send size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="glass-panel rounded-lg p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-black text-zinc-950 dark:text-white">{language === 'en' ? 'Conversation history' : 'Lich su hoi thoai'}</h3>
            <button type="button" onClick={createSession} className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-600 text-white">
              <Plus size={17} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4 max-h-56 space-y-2 overflow-y-auto pr-1">
            {sessions.map((item) => (
              <div key={item._id} className={`flex items-center gap-2 rounded-lg border p-2 ${session?._id === item._id ? 'border-emerald-300 bg-emerald-50' : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950'}`}>
                <button type="button" onClick={() => setSession(item)} className="min-w-0 flex-1 text-left">
                  <p className="truncate text-sm font-black text-zinc-950 dark:text-white">{cleanText(item.title)}</p>
                  <p className="text-xs font-bold text-zinc-500">{item.messages?.length || 0} messages</p>
                </button>
                <button type="button" onClick={() => deleteSession(item._id)} className="grid h-8 w-8 place-items-center rounded-lg bg-rose-50 text-rose-700">
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-panel rounded-lg p-5">
          <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950 dark:text-white">
            <Sparkles className="text-amber-500" size={20} aria-hidden="true" />
            {t('conversation.promptTitle')}
          </h3>
          <div className="mt-4 space-y-2">
            {starters.map((item) => (
              <button key={item} onClick={() => setInput(item)} className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-3 text-left text-sm font-bold text-zinc-700 transition hover:border-emerald-200 hover:bg-emerald-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="glass-panel rounded-lg p-5">
          <h3 className="text-lg font-black text-zinc-950 dark:text-white">{t('conversation.quickScore')}</h3>
          <div className="mt-4 space-y-3">
            {[
              [t('common.pronunciation'), session?.metrics?.pronunciation || 0],
              [t('common.grammar'), session?.metrics?.grammar || 0],
              [t('common.fluency'), session?.metrics?.fluency || 0]
            ].map(([label, value]) => (
              <div key={label}>
                <div className="flex justify-between text-sm font-bold text-zinc-600 dark:text-zinc-300">
                  <span>{label}</span>
                  <span>{value}%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <button
          onClick={() => (speaking ? stopAudio() : speakMany(session?.messages || [], { onStart: () => setSpeaking(true), onEnd: () => setSpeaking(false) }))}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 font-black text-white dark:bg-white dark:text-zinc-950"
        >
          {speaking ? <Square size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
          {speaking ? 'Stop' : t('conversation.replayAll')}
        </button>
      </aside>
    </div>
  );
}
```

## frontend/src/pages/dashboard/DashboardPage.jsx

```jsx
import { BarChart3, BookOpen, CalendarCheck, Camera, MessageSquareText, Mic2, Sparkles, Target } from 'lucide-react';
import { StatCard } from '../../components/StatCard.jsx';
import { TopicCard } from '../../components/TopicCard.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { cleanText } from '../../utils/text.js';

export function DashboardPage({ stats, topics, vocabulary, selectedTopicId, onSelectTopic, setView }) {
  const { t } = useSettings();
  const actions = [
    { id: 'speaking', labelKey: 'dashboard.actions.speaking', icon: Mic2, tone: 'bg-sky-50 text-sky-700' },
    { id: 'conversation', labelKey: 'dashboard.actions.conversation', icon: MessageSquareText, tone: 'bg-emerald-50 text-emerald-700' },
    { id: 'palace', labelKey: 'dashboard.actions.palace', icon: Camera, tone: 'bg-violet-50 text-violet-700' },
    { id: 'coach', labelKey: 'dashboard.actions.coach', icon: Sparkles, tone: 'bg-amber-50 text-amber-700' }
  ];

  return (
    <div className="page-enter space-y-6">
      <header className="glass-panel overflow-hidden rounded-lg p-6">
        <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
          <div className="max-w-3xl">
            <p className="text-sm font-black uppercase tracking-wide text-emerald-700">{t('dashboard.eyebrow')}</p>
            <h2 className="mt-2 text-4xl font-black leading-tight text-zinc-950">
              {t('dashboard.title')}
            </h2>
            <p className="mt-3 text-base font-semibold leading-7 text-zinc-500">{t('dashboard.subtitle')}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setView('review')}
                className="soft-shine inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 text-sm font-black text-white shadow-soft"
              >
                <CalendarCheck size={18} aria-hidden="true" />
                {t('dashboard.reviewToday')}
              </button>
              <button
                type="button"
                onClick={() => setView('speaking')}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-5 text-sm font-black text-zinc-700 hover:border-sky-200 hover:bg-sky-50"
              >
                <Mic2 size={18} aria-hidden="true" />
                {t('dashboard.speaking')}
              </button>
            </div>
          </div>
          <div className="float-soft grid min-h-60 min-w-full place-items-center rounded-lg bg-gradient-to-br from-emerald-50 via-sky-50 to-amber-50 p-5 xl:min-w-96">
            <div className="relative h-48 w-72">
              <div className="absolute left-6 top-8 h-28 w-28 rotate-[-8deg] rounded-lg bg-white p-4 shadow-soft">
                <p className="text-4xl">ðŸ§ </p>
                <p className="mt-2 text-sm font-black text-zinc-950">Recall</p>
              </div>
              <div className="absolute right-5 top-2 h-32 w-32 rotate-[8deg] rounded-lg bg-white p-4 shadow-soft">
                <p className="text-4xl">ðŸ—£ï¸</p>
                <p className="mt-2 text-sm font-black text-zinc-950">Speaking</p>
              </div>
              <div className="absolute bottom-3 left-24 h-32 w-36 rounded-lg bg-zinc-950 p-4 text-white shadow-soft">
                <p className="text-4xl">ðŸ </p>
                <p className="mt-2 text-sm font-black">3D Palace</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              type="button"
              onClick={() => setView(action.id)}
              className="interactive-card flex min-h-24 items-center gap-4 rounded-lg border border-zinc-200 bg-white p-4 text-left shadow-soft"
            >
              <span className={`grid h-12 w-12 place-items-center rounded-lg ${action.tone}`}>
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="font-black text-zinc-950">{t(action.labelKey)}</span>
            </button>
          );
        })}
      </section>

      <section>
        <p className="text-sm font-black uppercase tracking-wide text-emerald-700">{t('dashboard.progressEyebrow')}</p>
        <h2 className="mt-1 text-2xl font-black text-zinc-950">{t('dashboard.progressTitle')}</h2>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('dashboard.learned')} value={stats.learnedWords} icon={BookOpen} accent="bg-emerald-100 text-emerald-700" />
        <StatCard label={t('dashboard.due')} value={stats.dueToday} icon={CalendarCheck} accent="bg-amber-100 text-amber-700" />
        <StatCard label={t('dashboard.accuracy')} value={`${stats.accuracy}%`} icon={Target} accent="bg-sky-100 text-sky-700" />
        <StatCard label={t('dashboard.total')} value={stats.totalWords} icon={BarChart3} accent="bg-rose-100 text-rose-700" />
      </div>

      <section className="glass-panel rounded-lg p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-xl font-black text-zinc-950">{t('dashboard.suggestedTopics')}</h3>
          <button type="button" onClick={() => setView('study')} className="rounded-lg px-3 py-2 text-sm font-black text-emerald-700 hover:bg-emerald-50">
            {t('dashboard.openList')}
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {topics.slice(0, 6).map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              wordCount={vocabulary[topic.id]?.length || 0}
              active={selectedTopicId === topic.id}
              onClick={() => {
                onSelectTopic(topic.id);
                setView('study');
              }}
            />
          ))}
        </div>
      </section>

      <section className="glass-panel rounded-lg p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-xl font-black text-zinc-950">{t('dashboard.weakTopics')}</h3>
            <p className="mt-1 text-sm font-semibold text-zinc-500">
              {stats.weakTopics.length ? t('dashboard.weakHint') : t('dashboard.weakEmpty')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setView('coach')}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-black text-white hover:bg-emerald-700"
          >
            {t('dashboard.viewCoach')}
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {(stats.weakTopics.length ? stats.weakTopics : [{ name: 'Business', nameVi: 'Kinh doanh', count: 5 }]).map((topic) => (
            <span key={topic.name} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-black text-amber-700">
              {cleanText(topic.nameVi || topic.name)}: {topic.count}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
```

## frontend/src/pages/explore/ExplorePage.jsx

```jsx
import { Compass, Flame, Search, Star, UsersRound } from 'lucide-react';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { cleanText } from '../../utils/text.js';

export function ExplorePage({ topics, vocabulary, setView, setSelectedTopicId }) {
  const { t } = useSettings();
  const collections = topics.slice(0, 9).map((topic, index) => ({
    ...topic,
    learners: [1240, 980, 1720, 860, 1430, 650, 2120, 540, 1180][index],
    rating: [4.9, 4.8, 4.7, 4.9, 4.6, 4.8, 4.9, 4.7, 4.8][index]
  }));

  return (
    <div className="page-enter space-y-6">
      <header className="glass-panel rounded-lg p-6">
        <p className="text-sm font-black uppercase tracking-wide text-sky-700">{t('explore.eyebrow')}</p>
        <div className="mt-2 flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
          <div>
            <h2 className="flex items-center gap-3 text-3xl font-black text-zinc-950">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-sky-50 text-sky-700">
                <Compass size={24} aria-hidden="true" />
              </span>
              {t('explore.title')}
            </h2>
            <p className="mt-2 max-w-2xl text-base font-semibold text-zinc-500">{t('explore.subtitle')}</p>
          </div>
          <div className="flex min-h-12 min-w-full items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 xl:min-w-96">
            <Search size={19} className="text-zinc-400" aria-hidden="true" />
            <input className="w-full bg-transparent font-semibold outline-none" placeholder={t('explore.search')} />
          </div>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {collections.map((topic) => (
          <article key={topic.id} className="interactive-card soft-shine rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <span className="text-4xl">{cleanText(topic.icon)}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">
                <Flame size={14} aria-hidden="true" />
                {t('explore.trending')}
              </span>
            </div>
            <h3 className="mt-4 text-xl font-black text-zinc-950">{cleanText(topic.name)}</h3>
            <p className="mt-1 text-sm font-semibold text-zinc-500">{cleanText(topic.nameVi)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-xs font-bold text-zinc-600">
                <UsersRound size={14} aria-hidden="true" />
                {topic.learners} {t('explore.learners')}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-xs font-bold text-zinc-600">
                <Star size={14} fill="currentColor" aria-hidden="true" />
                {topic.rating}
              </span>
              <span className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">
                {vocabulary[topic.id]?.length || 0} {t('common.words')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedTopicId(topic.id);
                setView('study');
              }}
              className="mt-5 min-h-11 w-full rounded-lg bg-zinc-950 text-sm font-black text-white"
            >
              {t('explore.studySet')}
            </button>
          </article>
        ))}
      </section>
    </div>
  );
}
```

## frontend/src/pages/memory-palace/MemoryPalaceLivePage.jsx

```jsx
import { Camera, Images, Rotate3D, ScanLine, Sparkles, Trash2, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MemoryPalace3DArtViewer } from '../../components/MemoryPalace3DArtViewer.jsx';
import { apiRequest } from '../../utils/api.js';

const palette = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316', '#64748b'];

const presetByWord = {
  bed: { position: { x: -2.25, y: 0.34, z: 1.45 }, scale: { x: 2.7, y: 0.62, z: 1.55 }, color: '#60a5fa' },
  pillow: { position: { x: -2.75, y: 0.86, z: 1.05 }, scale: { x: 0.72, y: 0.22, z: 0.48 }, color: '#e0f2fe' },
  pillowcase: { position: { x: -2.75, y: 0.86, z: 1.05 }, scale: { x: 0.72, y: 0.22, z: 0.48 }, color: '#e0f2fe' },
  blanket: { position: { x: -2.05, y: 0.76, z: 1.6 }, scale: { x: 1.55, y: 0.12, z: 1.02 }, color: '#34d399' },
  mattress: { position: { x: -2.25, y: 0.62, z: 1.45 }, scale: { x: 2.48, y: 0.24, z: 1.36 }, color: '#f8fafc' },
  lamp: { position: { x: -0.7, y: 0.82, z: 1.82 }, scale: { x: 0.36, y: 1.22, z: 0.36 }, color: '#facc15' },
  mirror: { position: { x: -3.88, y: 1.48, z: 0.25 }, scale: { x: 0.88, y: 1.42, z: 0.1 }, color: '#c4b5fd' },
  curtain: { position: { x: 3.78, y: 1.58, z: -1.45 }, scale: { x: 1.35, y: 1.85, z: 0.12 }, color: '#fb7185' },
  wardrobe: { position: { x: -3.15, y: 1.02, z: -1.25 }, scale: { x: 1.24, y: 2.05, z: 0.74 }, color: '#92400e' },
  closet: { position: { x: -3.15, y: 1.02, z: -1.25 }, scale: { x: 1.24, y: 2.05, z: 0.74 }, color: '#92400e' },
  carpet: { position: { x: 0.4, y: 0.03, z: 0.55 }, scale: { x: 2.6, y: 0.04, z: 1.6 }, color: '#a7f3d0' },
  desk: { position: { x: 2.0, y: 0.58, z: 1.2 }, scale: { x: 1.65, y: 0.82, z: 0.86 }, color: '#d97706' },
  chair: { position: { x: 0.75, y: 0.52, z: 1.3 }, scale: { x: 0.72, y: 0.92, z: 0.72 }, color: '#14b8a6' },
  laptop: { position: { x: 2.08, y: 1.05, z: 1.0 }, scale: { x: 0.78, y: 0.1, z: 0.48 }, color: '#475569' },
  window: { position: { x: 3.92, y: 1.72, z: -1.45 }, scale: { x: 1.25, y: 1.05, z: 0.1 }, color: '#38bdf8' },
  door: { position: { x: -3.92, y: 1.05, z: -1.45 }, scale: { x: 0.92, y: 2.1, z: 0.1 }, color: '#a16207' },
  refrigerator: { position: { x: -3.12, y: 1.08, z: -1.45 }, scale: { x: 0.95, y: 2.05, z: 0.78 }, color: '#e2e8f0' },
  stove: { position: { x: 1.82, y: 0.52, z: -1.25 }, scale: { x: 1.14, y: 0.88, z: 0.82 }, color: '#334155' },
  microwave: { position: { x: 2.85, y: 1.1, z: -1.38 }, scale: { x: 0.88, y: 0.52, z: 0.5 }, color: '#64748b' },
  monitor: { position: { x: 0.0, y: 1.22, z: 0.8 }, scale: { x: 1.08, y: 0.72, z: 0.12 }, color: '#2563eb' },
  screen: { position: { x: 0.0, y: 1.22, z: 0.8 }, scale: { x: 1.08, y: 0.72, z: 0.12 }, color: '#2563eb' },
  keyboard: { position: { x: 0.0, y: 0.76, z: 1.25 }, scale: { x: 1.08, y: 0.08, z: 0.34 }, color: '#475569' },
  mouse: { position: { x: 0.85, y: 0.79, z: 1.22 }, scale: { x: 0.34, y: 0.12, z: 0.48 }, color: '#0f172a' },
  printer: { position: { x: 2.2, y: 0.74, z: 0.8 }, scale: { x: 0.95, y: 0.58, z: 0.72 }, color: '#64748b' }
};

function normalize(value) {
  return String(value || '').toLowerCase().replace(/\u0000/g, '').trim();
}

function findPreset(word, index, total) {
  const normalized = normalize(word);
  const direct = presetByWord[normalized];
  if (direct) return direct;

  const matchedKey = Object.keys(presetByWord).find((key) => normalized.includes(key) || key.includes(normalized));
  if (matchedKey) return presetByWord[matchedKey];

  const columns = Math.ceil(Math.sqrt(total || 12));
  const row = Math.floor(index / columns);
  const col = index % columns;
  const spacing = 1.28;
  return {
    position: {
      x: (col - (columns - 1) / 2) * spacing,
      y: 0.58,
      z: 1.9 - row * 1.15
    },
    scale: { x: 0.74, y: 0.74, z: 0.74 },
    color: palette[index % palette.length]
  };
}

function buildTopicScene(words, imageCount) {
  const sceneWords = words.slice(0, 12);
  return {
    room: { width: 8.8, height: 3.4, depth: 7.4 },
    imageCount: Math.max(imageCount, 1),
    reconstructionMode: imageCount ? 'fallback-estimated' : 'fallback-estimated',
    objects: sceneWords.map((word, index) => {
      const preset = findPreset(word.word, index, sceneWords.length);
      return {
        id: word.id || `${word.word}-${index}`,
        name: word.word,
        word: word.word,
        meaningVi: word.meaningVi,
        icon: word.image || 'pin',
        position: preset.position,
        scale: preset.scale,
        color: preset.color
      };
    })
  };
}

async function compressImage(file) {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1280;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.74));
  if (!blob) return file;

  return new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
    type: 'image/jpeg',
    lastModified: Date.now()
  });
}

function createPhotoId(file) {
  return `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`;
}

export function MemoryPalaceLivePage({ topics, vocabulary }) {
  const bedroomTopic = topics.find((topic) => topic.id === 'topic-007-phong-ngu');
  const [topicId, setTopicId] = useState(bedroomTopic?.id || topics[0]?.id || '');
  const [photos, setPhotos] = useState([]);
  const [palace, setPalace] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedTopic = topics.find((topic) => topic.id === topicId) || topics[0];
  const topicWords = useMemo(() => (vocabulary[topicId] || []).slice(0, 24), [topicId, vocabulary]);
  const fallbackScene = useMemo(() => buildTopicScene(topicWords, photos.length), [photos.length, topicWords]);
  const scene3d = palace?.scene3d?.objects?.length ? palace.scene3d : fallbackScene;
  const sceneMode = scene3d.reconstructionMode === 'ai-estimated' ? 'Groq Vision' : 'Theo tá»« vá»±ng chá»§ Ä‘á»';

  async function addPhotos(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    setError('');
    const slots = Math.max(0, 8 - photos.length);
    if (!slots) {
      setError('Tá»‘i Ä‘a 8 áº£nh cho má»™t Memory Palace.');
      return;
    }

    const selectedFiles = files.slice(0, slots);
    const nextPhotos = await Promise.all(
      selectedFiles.map(async (file) => {
        const compressed = await compressImage(file).catch(() => file);
        return {
          id: createPhotoId(file),
          name: file.name,
          size: compressed.size,
          file: compressed,
          url: URL.createObjectURL(file)
        };
      })
    );

    setPhotos((current) => [...current, ...nextPhotos].slice(0, 8));
    setPalace(null);
  }

  function removePhoto(photoId) {
    setPhotos((current) => {
      const removed = current.find((item) => item.id === photoId);
      if (removed) URL.revokeObjectURL(removed.url);
      return current.filter((item) => item.id !== photoId);
    });
    setPalace(null);
  }

  async function scanImages() {
    if (!photos.length) {
      setError('Báº¡n cáº§n chá»n Ã­t nháº¥t 1 áº£nh.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('topicId', topicId);
      photos.slice(0, 8).forEach((photo) => formData.append('images', photo.file, photo.file.name));

      const result = await apiRequest('/memory-palace/scan', {
        method: 'POST',
        body: formData
      });
      setPalace(result.palace);
    } catch (scanError) {
      setError(scanError.message);
      setPalace({ scene3d: fallbackScene });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">Memory Palace 3D</p>
          <h2 className="mt-1 text-3xl font-black text-zinc-950">Dá»±ng phÃ²ng 3D tá»« áº£nh vÃ  tá»« vá»±ng</h2>
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">
            Chá»n tá»« 1 Ä‘áº¿n 8 áº£nh. Há»‡ thá»‘ng nÃ©n áº£nh, gá»­i Groq Vision phÃ¢n tÃ­ch váº­t thá»ƒ, rá»“i dá»±ng láº¡i má»™t phÃ²ng 3D dá»… nhá»› theo chá»§ Ä‘á».
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-black text-zinc-700 hover:bg-zinc-50">
            <Camera size={18} aria-hidden="true" />
            Chá»¥p áº£nh
            <input type="file" accept="image/*" capture="environment" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-black text-zinc-700 hover:bg-zinc-50">
            <Upload size={18} aria-hidden="true" />
            Chá»n áº£nh
            <input type="file" accept="image/*" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={scanImages}
            disabled={loading || photos.length < 1}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-black text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ScanLine size={18} aria-hidden="true" />
            {loading ? 'Äang phÃ¢n tÃ­ch...' : 'AI dá»±ng 3D'}
          </button>
        </div>
      </header>

      {error && <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-bold text-amber-800">{error}</div>}

      <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <label htmlFor="palace-topic" className="text-sm font-black text-zinc-700">
              Chá»§ Ä‘á»
            </label>
            <select
              id="palace-topic"
              value={topicId}
              onChange={(event) => {
                setTopicId(event.target.value);
                setPalace(null);
              }}
              className="mt-2 min-h-12 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-bold text-zinc-950"
            >
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name} - {topic.nameVi}
                </option>
              ))}
            </select>

            <div className="mt-5 rounded-lg bg-zinc-50 p-4">
              <span className="text-4xl" aria-hidden="true">
                {selectedTopic?.icon}
              </span>
              <h3 className="mt-3 text-lg font-black text-zinc-950">{selectedTopic?.name}</h3>
              <p className="mt-1 text-sm font-semibold text-zinc-500">{selectedTopic?.description}</p>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Images size={19} className="text-emerald-600" aria-hidden="true" />
                <h3 className="text-lg font-black text-zinc-950">áº¢nh Ä‘áº§u vÃ o</h3>
              </div>
              <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-black text-zinc-600">{photos.length}/8</span>
            </div>
            <p className="mt-1 text-xs font-bold text-zinc-500">Tá»‘i thiá»ƒu 1 áº£nh, tá»‘i Ä‘a 8 áº£nh. áº¢nh sáº½ Ä‘Æ°á»£c nÃ©n trÆ°á»›c khi gá»­i AI.</p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {photos.map((photo, index) => (
                <div key={photo.id} className="group relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
                  <img src={photo.url} alt={`áº¢nh phÃ²ng ${index + 1}`} className="aspect-square w-full object-cover" />
                  <div className="absolute bottom-1 left-1 rounded-md bg-zinc-950/70 px-2 py-1 text-[11px] font-bold text-white">
                    {Math.max(1, Math.round(photo.size / 1024))} KB
                  </div>
                  <button
                    type="button"
                    onClick={() => removePhoto(photo.id)}
                    className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-zinc-700 opacity-0 shadow-soft transition group-hover:opacity-100"
                    aria-label="XÃ³a áº£nh"
                    title="XÃ³a áº£nh"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
              {!photos.length && (
                <div className="col-span-2 grid min-h-40 place-items-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-5 text-center">
                  <div>
                    <Rotate3D className="mx-auto text-zinc-400" size={30} aria-hidden="true" />
                    <p className="mt-2 text-sm font-bold text-zinc-500">Chá»n áº£nh Ä‘á»ƒ AI phÃ¢n tÃ­ch váº­t thá»ƒ trong khÃ´ng gian.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950">
              <Sparkles size={19} className="text-amber-500" aria-hidden="true" />
              Tá»« Ä‘Æ°á»£c gáº¯n vÃ o mÃ´ hÃ¬nh
            </h3>
            <div className="mt-3 max-h-72 space-y-2 overflow-auto pr-1">
              {scene3d.objects.map((object) => (
                <div key={object.id} className="flex items-center justify-between gap-3 rounded-lg bg-zinc-50 px-3 py-2">
                  <span className="font-black text-zinc-950">{object.word}</span>
                  <span className="text-right text-sm font-bold text-zinc-500">{object.meaningVi}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft">
          <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 px-5 py-4 md:flex-row md:items-center">
            <div>
              <h3 className="text-lg font-black text-zinc-950">KhÃ´ng gian 3D</h3>
              <p className="text-sm font-bold text-zinc-500">
                {scene3d.objects.length} nhÃ£n tá»« vá»±ng Â· {scene3d.imageCount} áº£nh Â· {sceneMode}
              </p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-black text-emerald-700">Drag to rotate</span>
          </div>
          <MemoryPalace3DArtViewer scene3d={scene3d} />
        </section>
      </section>
    </div>
  );
}
```

## frontend/src/pages/memory-palace/MemoryPalaceModePage.jsx

```jsx
import { Camera, Images, Rotate3D, ScanLine, Sparkles, Trash2, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MemoryPalace3DArtViewer } from '../../components/MemoryPalace3DArtViewer.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

const palette = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316', '#64748b'];

const scenePresets = {
  bed: { position: { x: -2.25, y: 0.34, z: 1.45 }, scale: { x: 2.7, y: 0.62, z: 1.55 }, color: '#60a5fa' },
  pillow: { position: { x: -2.75, y: 0.86, z: 1.05 }, scale: { x: 0.72, y: 0.22, z: 0.48 }, color: '#e0f2fe' },
  blanket: { position: { x: -2.05, y: 0.76, z: 1.6 }, scale: { x: 1.55, y: 0.12, z: 1.02 }, color: '#34d399' },
  lamp: { position: { x: -0.7, y: 0.82, z: 1.82 }, scale: { x: 0.36, y: 1.22, z: 0.36 }, color: '#facc15' },
  mirror: { position: { x: -3.88, y: 1.48, z: 0.25 }, scale: { x: 0.88, y: 1.42, z: 0.1 }, color: '#c4b5fd' },
  curtain: { position: { x: 3.78, y: 1.58, z: -1.45 }, scale: { x: 1.35, y: 1.85, z: 0.12 }, color: '#fb7185' },
  wardrobe: { position: { x: -3.15, y: 1.02, z: -1.25 }, scale: { x: 1.24, y: 2.05, z: 0.74 }, color: '#92400e' },
  closet: { position: { x: -3.15, y: 1.02, z: -1.25 }, scale: { x: 1.24, y: 2.05, z: 0.74 }, color: '#92400e' },
  carpet: { position: { x: 0.4, y: 0.03, z: 0.55 }, scale: { x: 2.6, y: 0.04, z: 1.6 }, color: '#a7f3d0' },
  desk: { position: { x: 2.0, y: 0.58, z: 1.2 }, scale: { x: 1.65, y: 0.82, z: 0.86 }, color: '#d97706' },
  chair: { position: { x: 0.75, y: 0.52, z: 1.3 }, scale: { x: 0.72, y: 0.92, z: 0.72 }, color: '#14b8a6' },
  laptop: { position: { x: 2.08, y: 1.05, z: 1.0 }, scale: { x: 0.78, y: 0.1, z: 0.48 }, color: '#475569' },
  window: { position: { x: 3.92, y: 1.72, z: -1.45 }, scale: { x: 1.25, y: 1.05, z: 0.1 }, color: '#38bdf8' },
  door: { position: { x: -3.92, y: 1.05, z: -1.45 }, scale: { x: 0.92, y: 2.1, z: 0.1 }, color: '#a16207' },
  refrigerator: { position: { x: -3.12, y: 1.08, z: -1.45 }, scale: { x: 0.95, y: 2.05, z: 0.78 }, color: '#e2e8f0' },
  stove: { position: { x: 1.82, y: 0.52, z: -1.25 }, scale: { x: 1.14, y: 0.88, z: 0.82 }, color: '#334155' },
  microwave: { position: { x: 2.85, y: 1.1, z: -1.38 }, scale: { x: 0.88, y: 0.52, z: 0.5 }, color: '#64748b' },
  monitor: { position: { x: 0.0, y: 1.22, z: 0.8 }, scale: { x: 1.08, y: 0.72, z: 0.12 }, color: '#2563eb' },
  screen: { position: { x: 0.0, y: 1.22, z: 0.8 }, scale: { x: 1.08, y: 0.72, z: 0.12 }, color: '#2563eb' },
  keyboard: { position: { x: 0.0, y: 0.76, z: 1.25 }, scale: { x: 1.08, y: 0.08, z: 0.34 }, color: '#475569' },
  mouse: { position: { x: 0.85, y: 0.79, z: 1.22 }, scale: { x: 0.34, y: 0.12, z: 0.48 }, color: '#0f172a' },
  printer: { position: { x: 2.2, y: 0.74, z: 0.8 }, scale: { x: 0.95, y: 0.58, z: 0.72 }, color: '#64748b' }
};

function normalize(value) {
  return String(value || '').toLowerCase().replace(/\u0000/g, '').trim();
}

function clampPercent(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(94, Math.max(6, number));
}

function findPreset(word, index, total) {
  const normalized = normalize(word);
  const direct = scenePresets[normalized];
  if (direct) return direct;

  const matchedKey = Object.keys(scenePresets).find((key) => normalized.includes(key) || key.includes(normalized));
  if (matchedKey) return scenePresets[matchedKey];

  const columns = Math.ceil(Math.sqrt(total || 12));
  const row = Math.floor(index / columns);
  const col = index % columns;
  return {
    position: {
      x: (col - (columns - 1) / 2) * 1.28,
      y: 0.58,
      z: 1.9 - row * 1.15
    },
    scale: { x: 0.74, y: 0.74, z: 0.74 },
    color: palette[index % palette.length]
  };
}

function buildFallbackScene(words, imageCount) {
  const sceneWords = words.slice(0, 12);
  return {
    room: { width: 8.8, height: 3.4, depth: 7.4 },
    imageCount: Math.max(imageCount, 1),
    reconstructionMode: 'fallback-estimated',
    objects: sceneWords.map((word, index) => {
      const preset = findPreset(word.word, index, sceneWords.length);
      return {
        id: word.id || `${word.word}-${index}`,
        name: cleanText(word.word),
        word: cleanText(word.word),
        meaningVi: cleanText(word.meaningVi),
        icon: cleanText(word.image || 'pin'),
        position: preset.position,
        scale: preset.scale,
        color: preset.color
      };
    })
  };
}

function buildFallbackLabels(words) {
  return words.slice(0, 12).map((word, index) => ({
    word: cleanText(word.word),
    meaningVi: cleanText(word.meaningVi),
    icon: cleanText(word.image || 'pin'),
    x: 14 + ((index * 17) % 72),
    y: 18 + ((index * 13) % 64)
  }));
}

async function compressImage(file) {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1280;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.74));
  if (!blob) return file;

  return new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
    type: 'image/jpeg',
    lastModified: Date.now()
  });
}

function createPhotoId(file) {
  return `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`;
}

function ModeButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-10 rounded-lg px-4 text-sm font-black transition ${
        active ? 'bg-zinc-950 text-white shadow-soft' : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50'
      }`}
    >
      {children}
    </button>
  );
}

function Palace2DView({ photo, labels, t }) {
  if (!photo) {
    return (
      <div className="grid min-h-[620px] place-items-center bg-zinc-50 p-8 text-center">
        <div>
          <Rotate3D className="mx-auto text-zinc-400" size={38} aria-hidden="true" />
          <p className="mt-3 text-sm font-bold text-zinc-500">{t('palace.emptyViewer')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[620px] overflow-hidden bg-zinc-950">
      <img src={photo.url} alt={t('palace.altPalace')} className="absolute inset-0 h-full w-full object-cover opacity-95" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/30 via-transparent to-transparent" />
      {labels.map((label, index) => (
        <button
          key={`${label.word}-${index}`}
          type="button"
          style={{
            left: `${clampPercent(label.x, 18 + ((index * 17) % 72))}%`,
            top: `${clampPercent(label.y, 18 + ((index * 13) % 64))}%`
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border border-white/70 bg-zinc-950/88 px-3 py-2 text-left text-white shadow-soft backdrop-blur transition hover:scale-105"
          title={`${cleanText(label.word)}: ${cleanText(label.meaningVi)}`}
        >
          <span className="block text-sm font-black uppercase leading-none">{cleanText(label.word)}</span>
          <span className="mt-1 block max-w-40 truncate text-xs font-bold text-emerald-200">{cleanText(label.meaningVi)}</span>
        </button>
      ))}
    </div>
  );
}

export function MemoryPalaceModePage({ topics, vocabulary }) {
  const { t } = useSettings();
  const bedroomTopic = topics.find((topic) => topic.id === 'topic-007-phong-ngu');
  const [topicId, setTopicId] = useState(bedroomTopic?.id || topics[0]?.id || '');
  const [viewMode, setViewMode] = useState('2d');
  const [photos, setPhotos] = useState([]);
  const [palace, setPalace] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedTopic = topics.find((topic) => topic.id === topicId) || topics[0];
  const topicWords = useMemo(() => (vocabulary[topicId] || []).slice(0, 24), [topicId, vocabulary]);
  const fallbackScene = useMemo(() => buildFallbackScene(topicWords, photos.length), [photos.length, topicWords]);
  const fallbackLabels = useMemo(() => buildFallbackLabels(topicWords), [topicWords]);
  const scene3d = palace?.scene3d?.objects?.length ? palace.scene3d : fallbackScene;
  const labels2d = palace?.labels?.length ? palace.labels : fallbackLabels;
  const visibleItems = viewMode === '2d' ? labels2d : scene3d.objects;
  const sceneMode = scene3d.reconstructionMode === 'ai-estimated' ? 'Groq Vision' : t('palace.topicBased');

  async function addPhotos(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    setError('');
    const slots = Math.max(0, 8 - photos.length);
    if (!slots) {
      setError(t('palace.maxPhotos'));
      return;
    }

    const selectedFiles = files.slice(0, slots);
    const nextPhotos = await Promise.all(
      selectedFiles.map(async (file) => {
        const compressed = await compressImage(file).catch(() => file);
        return {
          id: createPhotoId(file),
          name: file.name,
          size: compressed.size,
          file: compressed,
          url: URL.createObjectURL(file)
        };
      })
    );

    setPhotos((current) => [...current, ...nextPhotos].slice(0, 8));
    setPalace(null);
    setViewMode('2d');
  }

  function removePhoto(photoId) {
    setPhotos((current) => {
      const removed = current.find((item) => item.id === photoId);
      if (removed) URL.revokeObjectURL(removed.url);
      return current.filter((item) => item.id !== photoId);
    });
    setPalace(null);
  }

  async function scanImages() {
    if (!photos.length) {
      setError(t('palace.needPhoto'));
      return;
    }

    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('topicId', topicId);
      photos.slice(0, 8).forEach((photo) => formData.append('images', photo.file, photo.file.name));

      const result = await apiRequest('/memory-palace/scan', {
        method: 'POST',
        body: formData
      });
      setPalace(result.palace);
      setViewMode('2d');
    } catch (scanError) {
      setError(scanError.message);
      setPalace({ labels: fallbackLabels, scene3d: fallbackScene });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">{t('palace.eyebrow')}</p>
          <h2 className="mt-1 text-3xl font-black text-zinc-950">{t('palace.title')}</h2>
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">{t('palace.subtitle')}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-black text-zinc-700 hover:bg-zinc-50">
            <Camera size={18} aria-hidden="true" />
            {t('palace.capture')}
            <input type="file" accept="image/*" capture="environment" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-black text-zinc-700 hover:bg-zinc-50">
            <Upload size={18} aria-hidden="true" />
            {t('palace.upload')}
            <input type="file" accept="image/*" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={scanImages}
            disabled={loading || photos.length < 1}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-black text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ScanLine size={18} aria-hidden="true" />
            {loading ? t('palace.scanning') : t('palace.scan')}
          </button>
        </div>
      </header>

      {error && <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-bold text-amber-800">{error}</div>}

      <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <label htmlFor="palace-topic" className="text-sm font-black text-zinc-700">
              {t('palace.topic')}
            </label>
            <select
              id="palace-topic"
              value={topicId}
              onChange={(event) => {
                setTopicId(event.target.value);
                setPalace(null);
              }}
              className="mt-2 min-h-12 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-bold text-zinc-950"
            >
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {cleanText(topic.name)} - {cleanText(topic.nameVi)}
                </option>
              ))}
            </select>

            <div className="mt-5 rounded-lg bg-zinc-50 p-4">
              <span className="text-4xl" aria-hidden="true">
                {cleanText(selectedTopic?.icon)}
              </span>
              <h3 className="mt-3 text-lg font-black text-zinc-950">{cleanText(selectedTopic?.name)}</h3>
              <p className="mt-1 text-sm font-semibold text-zinc-500">{cleanText(selectedTopic?.description)}</p>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Images size={19} className="text-emerald-600" aria-hidden="true" />
                <h3 className="text-lg font-black text-zinc-950">{t('palace.photos')}</h3>
              </div>
              <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-black text-zinc-600">{photos.length}/8</span>
            </div>
            <p className="mt-1 text-xs font-bold text-zinc-500">{t('palace.photoRule')}</p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {photos.map((photo, index) => (
                <div key={photo.id} className="group relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
                  <img src={photo.url} alt={t('palace.altPhoto', { index: index + 1 })} className="aspect-square w-full object-cover" />
                  <div className="absolute bottom-1 left-1 rounded-md bg-zinc-950/70 px-2 py-1 text-[11px] font-bold text-white">
                    {Math.max(1, Math.round(photo.size / 1024))} KB
                  </div>
                  <button
                    type="button"
                    onClick={() => removePhoto(photo.id)}
                    className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-zinc-700 opacity-0 shadow-soft transition group-hover:opacity-100"
                    aria-label={t('palace.deletePhoto')}
                    title={t('palace.deletePhoto')}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
              {!photos.length && (
                <div className="col-span-2 grid min-h-40 place-items-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-5 text-center">
                  <div>
                    <Rotate3D className="mx-auto text-zinc-400" size={30} aria-hidden="true" />
                    <p className="mt-2 text-sm font-bold text-zinc-500">{t('palace.choosePhotoHint')}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950">
              <Sparkles size={19} className="text-amber-500" aria-hidden="true" />
              {t('palace.labeledWords')}
            </h3>
            <div className="mt-3 max-h-72 space-y-2 overflow-auto pr-1">
              {visibleItems.map((item, index) => (
                <div key={`${item.word}-${index}`} className="flex items-center justify-between gap-3 rounded-lg bg-zinc-50 px-3 py-2">
                  <span className="font-black text-zinc-950">{cleanText(item.word)}</span>
                  <span className="text-right text-sm font-bold text-zinc-500">{cleanText(item.meaningVi)}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft">
          <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 px-5 py-4 md:flex-row md:items-center">
            <div>
              <h3 className="text-lg font-black text-zinc-950">{viewMode === '2d' ? t('palace.view2d') : t('palace.view3d')}</h3>
              <p className="text-sm font-bold text-zinc-500">
                {t('palace.labels', { count: visibleItems.length })} Â· {t('palace.photosCount', { count: photos.length || scene3d.imageCount })} Â· {viewMode === '2d' ? t('palace.realPhoto') : sceneMode}
              </p>
            </div>
            <div className="flex gap-2">
              <ModeButton active={viewMode === '2d'} onClick={() => setViewMode('2d')}>
                2D
              </ModeButton>
              <ModeButton active={viewMode === '3d'} onClick={() => setViewMode('3d')}>
                3D
              </ModeButton>
            </div>
          </div>

          {viewMode === '2d' ? (
            <Palace2DView photo={photos[0]} labels={labels2d} t={t} />
          ) : (
            <MemoryPalace3DArtViewer scene3d={scene3d} />
          )}
        </section>
      </section>
    </div>
  );
}
```

## frontend/src/pages/memory-palace/MemoryPalacePage.jsx

```jsx
import { Camera, Images, Rotate3D, ScanLine, Trash2, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MemoryPalace3DViewer } from '../../components/MemoryPalace3DViewer.jsx';

const objectPresets3d = {
  bed: { position: { x: -2.4, y: 0.35, z: 1.6 }, scale: { x: 2.2, y: 0.45, z: 1.35 }, color: '#60a5fa' },
  desk: { position: { x: 2.2, y: 0.55, z: 1.2 }, scale: { x: 1.45, y: 0.75, z: 0.75 }, color: '#d97706' },
  chair: { position: { x: 0.8, y: 0.45, z: 1.4 }, scale: { x: 0.65, y: 0.8, z: 0.65 }, color: '#14b8a6' },
  window: { position: { x: 3.7, y: 1.8, z: -1.5 }, scale: { x: 1.25, y: 0.12, z: 0.85 }, color: '#38bdf8' },
  door: { position: { x: -3.7, y: 1.0, z: -1.4 }, scale: { x: 0.95, y: 0.12, z: 1.9 }, color: '#a16207' },
  laptop: { position: { x: 2.3, y: 1.05, z: 1.1 }, scale: { x: 0.75, y: 0.12, z: 0.45 }, color: '#475569' },
  lamp: { position: { x: -1.1, y: 0.8, z: 2.0 }, scale: { x: 0.38, y: 1.05, z: 0.38 }, color: '#facc15' },
  mirror: { position: { x: -3.7, y: 1.55, z: 0.6 }, scale: { x: 0.85, y: 0.12, z: 1.35 }, color: '#c4b5fd' },
  curtain: { position: { x: 3.6, y: 1.6, z: -1.0 }, scale: { x: 1.25, y: 0.12, z: 1.5 }, color: '#fb7185' },
  wardrobe: { position: { x: -2.9, y: 1.0, z: -1.2 }, scale: { x: 1.25, y: 2.0, z: 0.8 }, color: '#92400e' }
};

const scenePalette = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316'];

function normalizeWord3d(value) {
  return String(value || '').trim().toLowerCase();
}

function fallbackObject3d(index, imageCount) {
  const angle = (index / Math.max(8, imageCount + 4)) * Math.PI * 2;
  const radius = 2.2 + (index % 3) * 0.45;

  return {
    position: {
      x: Math.cos(angle) * radius,
      y: 0.45 + (index % 2) * 0.25,
      z: Math.sin(angle) * radius
    },
    scale: { x: 0.75, y: 0.75, z: 0.75 },
    color: scenePalette[index % scenePalette.length]
  };
}

function buildScene3d(words, imageCount) {
  return {
    room: { width: 8, height: 3.2, depth: 7 },
    imageCount,
    reconstructionMode: imageCount > 1 ? 'multi-image-ai-estimated' : 'single-image-estimated',
    objects: words.slice(0, 12).map((word, index) => {
      const preset = objectPresets3d[normalizeWord3d(word.word)] || fallbackObject3d(index, imageCount);

      return {
        id: word.id,
        name: word.word,
        word: word.word,
        meaningVi: word.meaningVi,
        icon: word.image || 'ðŸ“',
        position: preset.position,
        scale: preset.scale,
        color: preset.color
      };
    })
  };
}

export function MemoryPalacePage({ topics, vocabulary }) {
  const bedroomTopic = topics.find((topic) => topic.id === 'topic-007-phong-ngu');
  const [topicId, setTopicId] = useState(bedroomTopic?.id || topics[0]?.id || '');
  const [photos, setPhotos] = useState([]);
  const [sceneReady, setSceneReady] = useState(true);
  const selectedTopic = topics.find((topic) => topic.id === topicId) || topics[0];
  const topicWords = useMemo(() => (vocabulary[topicId] || []).slice(0, 24), [topicId, vocabulary]);
  const scene3d = useMemo(() => buildScene3d(topicWords, Math.max(photos.length, 3)), [photos.length, topicWords]);

  const addPhotos = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    const nextPhotos = files.map((file) => ({
      id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
      name: file.name,
      url: URL.createObjectURL(file)
    }));

    setPhotos((current) => [...current, ...nextPhotos].slice(0, 8));
    setSceneReady(false);
    event.target.value = '';
  };

  const removePhoto = (photoId) => {
    setPhotos((current) => {
      const photo = current.find((item) => item.id === photoId);
      if (photo) {
        URL.revokeObjectURL(photo.url);
      }
      return current.filter((item) => item.id !== photoId);
    });
    setSceneReady(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Memory Palace AI 3D</p>
          <h2 className="mt-1 text-3xl font-bold text-zinc-950">Gá»™p nhiá»u áº£nh thÃ nh khÃ´ng gian 3D</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-bold text-zinc-700 hover:bg-zinc-50">
            <Camera size={18} aria-hidden="true" />
            Chá»¥p thÃªm
            <input type="file" accept="image/*" capture="environment" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-bold text-zinc-700 hover:bg-zinc-50">
            <Upload size={18} aria-hidden="true" />
            Chá»n nhiá»u áº£nh
            <input type="file" accept="image/*" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={() => setSceneReady(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <ScanLine size={18} aria-hidden="true" />
            AI gá»™p 3D
          </button>
        </div>
      </header>

      <section className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
            <label htmlFor="palace-topic" className="text-sm font-bold text-zinc-700">
              Chá»§ Ä‘á»
            </label>
            <select
              id="palace-topic"
              value={topicId}
              onChange={(event) => {
                setTopicId(event.target.value);
                setSceneReady(true);
              }}
              className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-semibold text-zinc-950"
            >
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name} - {topic.nameVi}
                </option>
              ))}
            </select>

            <div className="mt-5 rounded-lg bg-zinc-50 p-4">
              <span className="text-4xl" aria-hidden="true">
                {selectedTopic?.icon}
              </span>
              <h3 className="mt-3 text-lg font-bold text-zinc-950">{selectedTopic?.name}</h3>
              <p className="mt-1 text-sm font-medium text-zinc-500">{selectedTopic?.description}</p>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Images size={19} className="text-emerald-600" aria-hidden="true" />
                <h3 className="text-lg font-bold text-zinc-950">áº¢nh Ä‘áº§u vÃ o</h3>
              </div>
              <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-bold text-zinc-600">{photos.length}/8</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {photos.map((photo, index) => (
                <div key={photo.id} className="group relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
                  <img src={photo.url} alt={`áº¢nh phÃ²ng ${index + 1}`} className="aspect-square w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(photo.id)}
                    className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-zinc-700 opacity-0 shadow-soft transition group-hover:opacity-100"
                    aria-label="XÃ³a áº£nh"
                    title="XÃ³a áº£nh"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
              {!photos.length && (
                <div className="col-span-2 grid min-h-36 place-items-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-4 text-center">
                  <div>
                    <Rotate3D className="mx-auto text-zinc-400" size={28} aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-zinc-500">
                      Chá»n 3-8 áº£nh quanh phÃ²ng Ä‘á»ƒ mÃ´ hÃ¬nh 3D chÃ­nh xÃ¡c hÆ¡n.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
            <h3 className="text-lg font-bold text-zinc-950">Tá»« sáº½ gáº¯n vÃ o mÃ´ hÃ¬nh</h3>
            <div className="mt-3 max-h-72 space-y-2 overflow-auto pr-1">
              {topicWords.slice(0, 12).map((word) => (
                <div key={word.id} className="flex items-center justify-between gap-3 rounded-lg bg-zinc-50 px-3 py-2">
                  <span className="font-bold text-zinc-950">{word.word}</span>
                  <span className="text-right text-sm font-semibold text-zinc-500">{word.meaningVi}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft">
          <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 px-4 py-3 md:flex-row md:items-center">
            <div>
              <h3 className="text-lg font-bold text-zinc-950">KhÃ´ng gian 3D</h3>
              <p className="text-sm font-medium text-zinc-500">
                {sceneReady
                  ? `${scene3d.objects.length} nhÃ£n tá»« vá»±ng trong mÃ´ hÃ¬nh, dá»±ng tá»« ${scene3d.imageCount} áº£nh.`
                  : 'áº¢nh Ä‘Ã£ thay Ä‘á»•i, báº¥m AI gá»™p 3D Ä‘á»ƒ cáº­p nháº­t mÃ´ hÃ¬nh.'}
              </p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">Drag to rotate</span>
          </div>
          <MemoryPalace3DViewer scene3d={scene3d} />
        </section>
      </section>
    </div>
  );
}

function positionWord(word, index) {
  if (word.x && word.y) {
    return word;
  }

  return {
    ...word,
    x: 18 + ((index * 17) % 64),
    y: 28 + ((index * 13) % 50)
  };
}

function MemoryPalacePage2DBackup({ topics, vocabulary }) {
  const [topicId, setTopicId] = useState('bedroom');
  const [preview, setPreview] = useState('');
  const [scanned, setScanned] = useState(true);
  const selectedTopic = topics.find((topic) => topic.id === topicId) || topics[0];
  const labels = useMemo(() => (vocabulary[topicId] || []).map(positionWord), [topicId, vocabulary]);

  const handleImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
      setScanned(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Memory Palace AI</p>
          <h2 className="mt-1 text-3xl font-bold text-zinc-950">Gáº¯n tá»« vá»±ng vÃ o khÃ´ng gian quen thuá»™c</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-bold text-zinc-700 hover:bg-zinc-50">
            <Upload size={18} aria-hidden="true" />
            Táº£i áº£nh
            <input type="file" accept="image/*" onChange={handleImage} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={() => setScanned(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <ScanLine size={18} aria-hidden="true" />
            QuÃ©t khÃ´ng gian
          </button>
        </div>
      </header>

      <section className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
          <label htmlFor="palace-topic" className="text-sm font-bold text-zinc-700">
            Chá»§ Ä‘á»
          </label>
          <select
            id="palace-topic"
            value={topicId}
            onChange={(event) => {
              setTopicId(event.target.value);
              setScanned(true);
            }}
            className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-semibold text-zinc-950"
          >
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name} - {topic.nameVi}
              </option>
            ))}
          </select>

          <div className="mt-5 rounded-lg bg-zinc-50 p-4">
            <span className="text-4xl" aria-hidden="true">
              {selectedTopic.icon}
            </span>
            <h3 className="mt-3 text-lg font-bold text-zinc-950">{selectedTopic.name}</h3>
            <p className="mt-1 text-sm font-medium text-zinc-500">{selectedTopic.description}</p>
          </div>

          <div className="mt-5 space-y-2">
            {labels.slice(0, 6).map((word) => (
              <div key={word.id} className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2">
                <span className="font-bold text-zinc-950">{word.word}</span>
                <span className="text-xl" aria-hidden="true">
                  {word.image}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative min-h-[520px] overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft">
          <div className="memory-room absolute inset-0">
            {preview && <img src={preview} alt="KhÃ´ng gian Ä‘Ã£ táº£i lÃªn" className="h-full w-full object-cover" />}
          </div>
          {!preview && (
            <div className="absolute inset-0">
              <div className="absolute bottom-[12%] left-[8%] h-[24%] w-[35%] rounded-lg bg-emerald-200/80" />
              <div className="absolute right-[13%] top-[18%] h-[22%] w-[23%] rounded-lg border-4 border-sky-200 bg-white/70" />
              <div className="absolute bottom-[20%] right-[12%] h-[16%] w-[28%] rounded-lg bg-amber-200/90" />
              <div className="absolute bottom-[14%] right-[35%] h-[18%] w-[12%] rounded-lg bg-rose-200/90" />
              <div className="absolute left-[4%] top-[24%] h-[45%] w-[16%] rounded-lg bg-violet-200/80" />
            </div>
          )}
          <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-lg bg-white/90 px-3 py-2 text-sm font-bold text-zinc-700 shadow-soft">
            <Camera size={18} aria-hidden="true" />
            {scanned ? 'AI labels active' : 'áº¢nh Ä‘Ã£ táº£i'}
          </div>
          {scanned &&
            labels.map((word) => (
              <button
                type="button"
                key={word.id}
                style={{ left: `${word.x}%`, top: `${word.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border border-white/80 bg-zinc-950/88 px-3 py-2 text-left text-white shadow-soft backdrop-blur"
                title={`${word.word}: ${word.meaningVi}`}
              >
                <span className="mr-2" aria-hidden="true">
                  {word.image}
                </span>
                <span className="text-sm font-bold uppercase">{word.word}</span>
              </button>
            ))}
        </div>
      </section>
    </div>
  );
}
```

## frontend/src/pages/memory-palace/MemoryPalacePage2D.jsx

```jsx
import { Camera, ScanLine, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';

function positionWord(word, index) {
  if (word.x && word.y) {
    return word;
  }

  return {
    ...word,
    x: 18 + ((index * 17) % 64),
    y: 28 + ((index * 13) % 50)
  };
}

export function MemoryPalacePage({ topics, vocabulary }) {
  const [topicId, setTopicId] = useState('bedroom');
  const [preview, setPreview] = useState('');
  const [scanned, setScanned] = useState(true);
  const selectedTopic = topics.find((topic) => topic.id === topicId) || topics[0];
  const labels = useMemo(() => (vocabulary[topicId] || []).map(positionWord), [topicId, vocabulary]);

  const handleImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
      setScanned(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Memory Palace AI</p>
          <h2 className="mt-1 text-3xl font-bold text-zinc-950">Gáº¯n tá»« vá»±ng vÃ o khÃ´ng gian quen thuá»™c</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-bold text-zinc-700 hover:bg-zinc-50">
            <Upload size={18} aria-hidden="true" />
            Táº£i áº£nh
            <input type="file" accept="image/*" onChange={handleImage} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={() => setScanned(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <ScanLine size={18} aria-hidden="true" />
            QuÃ©t khÃ´ng gian
          </button>
        </div>
      </header>

      <section className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
          <label htmlFor="palace-topic" className="text-sm font-bold text-zinc-700">
            Chá»§ Ä‘á»
          </label>
          <select
            id="palace-topic"
            value={topicId}
            onChange={(event) => {
              setTopicId(event.target.value);
              setScanned(true);
            }}
            className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-semibold text-zinc-950"
          >
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name} - {topic.nameVi}
              </option>
            ))}
          </select>

          <div className="mt-5 rounded-lg bg-zinc-50 p-4">
            <span className="text-4xl" aria-hidden="true">
              {selectedTopic.icon}
            </span>
            <h3 className="mt-3 text-lg font-bold text-zinc-950">{selectedTopic.name}</h3>
            <p className="mt-1 text-sm font-medium text-zinc-500">{selectedTopic.description}</p>
          </div>

          <div className="mt-5 space-y-2">
            {labels.slice(0, 6).map((word) => (
              <div key={word.id} className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2">
                <span className="font-bold text-zinc-950">{word.word}</span>
                <span className="text-xl" aria-hidden="true">
                  {word.image}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative min-h-[520px] overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft">
          <div className="memory-room absolute inset-0">
            {preview && <img src={preview} alt="KhÃ´ng gian Ä‘Ã£ táº£i lÃªn" className="h-full w-full object-cover" />}
          </div>
          {!preview && (
            <div className="absolute inset-0">
              <div className="absolute bottom-[12%] left-[8%] h-[24%] w-[35%] rounded-lg bg-emerald-200/80" />
              <div className="absolute right-[13%] top-[18%] h-[22%] w-[23%] rounded-lg border-4 border-sky-200 bg-white/70" />
              <div className="absolute bottom-[20%] right-[12%] h-[16%] w-[28%] rounded-lg bg-amber-200/90" />
              <div className="absolute bottom-[14%] right-[35%] h-[18%] w-[12%] rounded-lg bg-rose-200/90" />
              <div className="absolute left-[4%] top-[24%] h-[45%] w-[16%] rounded-lg bg-violet-200/80" />
            </div>
          )}
          <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-lg bg-white/90 px-3 py-2 text-sm font-bold text-zinc-700 shadow-soft">
            <Camera size={18} aria-hidden="true" />
            {scanned ? 'AI labels active' : 'áº¢nh Ä‘Ã£ táº£i'}
          </div>
          {scanned &&
            labels.map((word) => (
              <button
                type="button"
                key={word.id}
                style={{ left: `${word.x}%`, top: `${word.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border border-white/80 bg-zinc-950/88 px-3 py-2 text-left text-white shadow-soft backdrop-blur"
                title={`${word.word}: ${word.meaningVi}`}
              >
                <span className="mr-2" aria-hidden="true">
                  {word.image}
                </span>
                <span className="text-sm font-bold uppercase">{word.word}</span>
              </button>
            ))}
        </div>
      </section>
    </div>
  );
}
```

## frontend/src/pages/review/ReviewPage.jsx

```jsx
import { Brain, CalendarDays, CheckCircle2, Clock, TimerReset } from 'lucide-react';
import { Flashcard } from '../../components/Flashcard.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { cleanText } from '../../utils/text.js';

function formatDate(dateString, language) {
  return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date(dateString));
}

export function ReviewPage({ dueWords, upcomingCards, wordById, onRateWord }) {
  const { language, t } = useSettings();
  const now = new Date();
  const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const overdueCount = upcomingCards.filter((card) => new Date(card.dueAt) < now).length;
  const nextSevenDays = upcomingCards.filter((card) => {
    const dueAt = new Date(card.dueAt);
    return dueAt >= now && dueAt <= sevenDaysFromNow;
  }).length;
  const averageInterval = upcomingCards.length
    ? Math.round(upcomingCards.reduce((total, card) => total + (card.interval || 0), 0) / upcomingCards.length)
    : 0;
  const labels = {
    vi: {
      overdue: 'Qua han',
      next7: '7 ngay toi',
      avg: 'Interval TB',
      days: 'ngay',
      methodTitle: 'Cach tinh Spaced Repetition',
      methodText: 'Moi lan on, ban tu danh gia muc do nho. He thong tang/giam khoang lap lai de dua tu quay lai dung luc nao bo nao sap quen.',
      forgot: 'Quen: dua ve chu ky ngan, on lai ngay ngay mai.',
      hard: 'Kho: tang rat cham, uu tien xuat hien som.',
      normal: 'Binh thuong: tang theo ease factor hien tai.',
      easy: 'De: keo dai chu ky nhanh hon.',
      interval: 'Interval',
      last: 'Lan cuoi'
    },
    en: {
      overdue: 'Overdue',
      next7: 'Next 7 days',
      avg: 'Avg interval',
      days: 'days',
      methodTitle: 'How Spaced Repetition Works',
      methodText: 'After each review, you rate recall quality. The system expands or shortens the next interval so a word returns just before you forget it.',
      forgot: 'Forgot: reset to a short cycle and review tomorrow.',
      hard: 'Hard: grows slowly and appears again soon.',
      normal: 'Normal: grows by the current ease factor.',
      easy: 'Easy: expands the interval faster.',
      interval: 'Interval',
      last: 'Last'
    }
  }[language] || {};

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">{t('review.eyebrow')}</p>
          <h2 className="mt-1 text-3xl font-bold text-zinc-950">{t('review.title')}</h2>
        </div>
        <div className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-bold text-zinc-700">
          <CalendarDays size={18} aria-hidden="true" />
          {dueWords.length} {t('common.cards')}
        </div>
      </header>

      <section className="grid gap-3 md:grid-cols-3">
        {[
          [TimerReset, labels.overdue, overdueCount, 'bg-rose-50 text-rose-700'],
          [CalendarDays, labels.next7, nextSevenDays, 'bg-amber-50 text-amber-700'],
          [Clock, labels.avg, `${averageInterval} ${labels.days}`, 'bg-sky-50 text-sky-700']
        ].map(([Icon, label, value, tone]) => (
          <div key={label} className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-800 dark:bg-zinc-950">
            <div className={`grid h-10 w-10 place-items-center rounded-lg ${tone}`}>
              <Icon size={19} aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-black text-zinc-950 dark:text-white">{value}</p>
            <p className="text-sm font-bold text-zinc-500">{label}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Flashcard words={dueWords} onRate={onRateWord} />

        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-zinc-950">{t('review.upcoming')}</h3>
              <p className="mt-1 text-sm font-medium text-zinc-500">{t('review.cycleHint')}</p>
            </div>
            <CheckCircle2 className="text-emerald-600" size={24} aria-hidden="true" />
          </div>
          <div className="mt-4 divide-y divide-zinc-100">
            {upcomingCards.slice(0, 8).map((card) => {
              const word = wordById[card.wordId];

              if (!word) {
                return null;
              }

              return (
                <div key={word.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-zinc-100 text-xl" aria-hidden="true">
                      {cleanText(word.image)}
                    </span>
                    <div>
                      <p className="font-bold text-zinc-950">{cleanText(word.word)}</p>
                      <p className="text-sm font-medium text-zinc-500">{cleanText(word.meaningVi)}</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-bold text-zinc-600">
                    {formatDate(card.dueAt, language)}
                  </span>
                  <span className="hidden rounded-md bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700 sm:inline-flex">
                    {labels.interval}: {card.interval || 0} {labels.days}
                  </span>
                  <span className="hidden rounded-md bg-sky-50 px-2 py-1 text-xs font-bold text-sky-700 sm:inline-flex">
                    {labels.last}: {t(`flashcard.ratings.${card.lastRating || 'normal'}`)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
            <Brain size={22} aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-xl font-black text-zinc-950 dark:text-white">{labels.methodTitle}</h3>
            <p className="mt-1 text-sm font-semibold leading-6 text-zinc-500">{labels.methodText}</p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          {[labels.forgot, labels.hard, labels.normal, labels.easy].map((item) => (
            <div key={item} className="rounded-lg bg-zinc-50 p-3 text-sm font-bold leading-6 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
              {item}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
```

## frontend/src/pages/sets/MySetsPage.jsx

```jsx
import { BookPlus, FolderPlus, Lock, Plus, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Flashcard } from '../../components/Flashcard.jsx';
import { VocabularyCard } from '../../components/VocabularyCard.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { cleanText } from '../../utils/text.js';

const emptyWord = {
  word: '',
  ipa: '',
  meaningVi: '',
  example: '',
  partOfSpeech: 'noun',
  image: 'ðŸ”¤'
};

export function MySetsPage({
  customSets,
  activeSetId,
  setActiveSetId,
  onCreateSet,
  onAddWord,
  favorites,
  onToggleFavorite,
  onRateWord
}) {
  const { t } = useSettings();
  const [setForm, setSetForm] = useState({
    title: '',
    description: '',
    visibility: 'private'
  });
  const [wordForm, setWordForm] = useState(emptyWord);
  const activeSet = customSets.find((set) => set.id === activeSetId) || customSets[0];
  const activeWords = activeSet?.words || [];

  const canCreateSet = useMemo(() => setForm.title.trim().length >= 2, [setForm.title]);
  const canAddWord = useMemo(
    () => wordForm.word.trim().length >= 1 && wordForm.meaningVi.trim().length >= 1,
    [wordForm.meaningVi, wordForm.word]
  );

  const createSet = (event) => {
    event.preventDefault();
    if (!canCreateSet) {
      return;
    }

    onCreateSet(setForm);
    setSetForm({ title: '', description: '', visibility: 'private' });
  };

  const addWord = (event) => {
    event.preventDefault();
    if (!activeSet || !canAddWord) {
      return;
    }

    onAddWord(activeSet.id, wordForm);
    setWordForm(emptyWord);
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">{t('sets.eyebrow')}</p>
        <h2 className="mt-1 text-3xl font-bold text-zinc-950">{t('sets.title')}</h2>
      </header>

      <section className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-4">
          <form onSubmit={createSet} className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
            <div className="mb-4 flex items-center gap-2">
              <FolderPlus className="text-emerald-600" size={21} aria-hidden="true" />
              <h3 className="text-lg font-bold text-zinc-950">{t('sets.createSet')}</h3>
            </div>
            <label className="text-sm font-bold text-zinc-700" htmlFor="set-title">
              {t('sets.setName')}
            </label>
            <input
              id="set-title"
              value={setForm.title}
              onChange={(event) => setSetForm((form) => ({ ...form, title: event.target.value }))}
              className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 px-3 py-2 font-semibold text-zinc-950"
              placeholder={t('sets.setNamePlaceholder')}
            />
            <label className="mt-4 block text-sm font-bold text-zinc-700" htmlFor="set-description">
              {t('sets.description')}
            </label>
            <textarea
              id="set-description"
              value={setForm.description}
              onChange={(event) => setSetForm((form) => ({ ...form, description: event.target.value }))}
              className="mt-2 min-h-24 w-full resize-none rounded-lg border border-zinc-200 px-3 py-2 font-medium text-zinc-950"
              placeholder={t('sets.descriptionPlaceholder')}
            />
            <div className="mt-4 grid grid-cols-2 gap-2">
              {[
                { value: 'private', label: t('common.private'), icon: Lock },
                { value: 'public', label: t('common.public'), icon: Users }
              ].map((option) => {
                const Icon = option.icon;
                const active = setForm.visibility === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setSetForm((form) => ({ ...form, visibility: option.value }))}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold ${
                      active ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-zinc-200 text-zinc-600'
                    }`}
                  >
                    <Icon size={17} aria-hidden="true" />
                    {option.label}
                  </button>
                );
              })}
            </div>
            <button
              type="submit"
              disabled={!canCreateSet}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-zinc-300"
            >
              <Plus size={18} aria-hidden="true" />
              {t('sets.create')}
            </button>
          </form>

          <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
            <h3 className="text-lg font-bold text-zinc-950">{t('sets.list')}</h3>
            <div className="mt-3 space-y-2">
              {customSets.map((set) => (
                <button
                  key={set.id}
                  type="button"
                  onClick={() => setActiveSetId(set.id)}
                  className={`w-full rounded-lg border px-3 py-3 text-left transition ${
                    activeSet?.id === set.id
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-zinc-200 bg-white hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold text-zinc-950">{cleanText(set.title)}</span>
                    <span className="rounded-md bg-white px-2 py-1 text-xs font-bold text-zinc-600">{set.words.length}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm font-medium text-zinc-500">{cleanText(set.description)}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div>
                <h3 className="text-xl font-bold text-zinc-950">{cleanText(activeSet?.title) || t('sets.noSet')}</h3>
                <p className="mt-1 text-sm font-medium text-zinc-500">{cleanText(activeSet?.description)}</p>
              </div>
              <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
                {activeWords.length} {t('common.words')}
              </span>
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <form onSubmit={addWord} className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
              <div className="mb-4 flex items-center gap-2">
                <BookPlus className="text-emerald-600" size={21} aria-hidden="true" />
                <h3 className="text-lg font-bold text-zinc-950">{t('sets.addWord')}</h3>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-bold text-zinc-700">
                  {t('sets.englishWord')}
                  <input
                    value={wordForm.word}
                    onChange={(event) => setWordForm((form) => ({ ...form, word: event.target.value }))}
                    className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 px-3 py-2 font-semibold text-zinc-950"
                    placeholder="Revenue"
                  />
                </label>
                <label className="block text-sm font-bold text-zinc-700">
                  {t('sets.vietnameseMeaning')}
                  <input
                    value={wordForm.meaningVi}
                    onChange={(event) => setWordForm((form) => ({ ...form, meaningVi: event.target.value }))}
                    className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 px-3 py-2 font-semibold text-zinc-950"
                    placeholder="Doanh thu"
                  />
                </label>
                <label className="block text-sm font-bold text-zinc-700">
                  IPA
                  <input
                    value={wordForm.ipa}
                    onChange={(event) => setWordForm((form) => ({ ...form, ipa: event.target.value }))}
                    className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 px-3 py-2 font-semibold text-zinc-950"
                    placeholder="/ËˆrevÉ™njuË/"
                  />
                </label>
                <label className="block text-sm font-bold text-zinc-700">
                  {t('sets.partOfSpeech')}
                  <input
                    value={wordForm.partOfSpeech}
                    onChange={(event) => setWordForm((form) => ({ ...form, partOfSpeech: event.target.value }))}
                    className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 px-3 py-2 font-semibold text-zinc-950"
                    placeholder="noun"
                  />
                </label>
                <label className="block text-sm font-bold text-zinc-700">
                  {t('sets.icon')}
                  <input
                    value={wordForm.image}
                    onChange={(event) => setWordForm((form) => ({ ...form, image: event.target.value }))}
                    className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 px-3 py-2 font-semibold text-zinc-950"
                    placeholder="ðŸ’¼"
                  />
                </label>
                <label className="block text-sm font-bold text-zinc-700 sm:col-span-2">
                  {t('sets.example')}
                  <input
                    value={wordForm.example}
                    onChange={(event) => setWordForm((form) => ({ ...form, example: event.target.value }))}
                    className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 px-3 py-2 font-semibold text-zinc-950"
                    placeholder="The company increased its revenue."
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={!activeSet || !canAddWord}
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-zinc-300"
              >
                <Plus size={18} aria-hidden="true" />
                {t('sets.addToSet')}
              </button>
            </form>

            <Flashcard words={activeWords} onRate={onRateWord} />
          </div>

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {activeWords.map((word) => (
              <VocabularyCard
                key={word.id}
                word={word}
                favorite={favorites.includes(word.id)}
                onToggleFavorite={() => onToggleFavorite(word.id)}
              />
            ))}
          </section>
        </div>
      </section>
    </div>
  );
}
```

## frontend/src/pages/speaking/SpeakingPracticeLivePage.jsx

```jsx
import { CheckCircle2, Mic2, Play, Send, SlidersHorizontal, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../utils/api.js';

const avatars = ['ðŸ‘©ðŸ½', 'ðŸ‘¨ðŸ»â€ðŸ¦³', 'ðŸ‘©ðŸ¾â€âš•ï¸', 'ðŸ‘±â€â™€ï¸', 'ðŸ‘¨ðŸ»â€ðŸ³', 'ðŸ‘©ðŸ¿â€ðŸ’¼', 'ðŸ‘¨ðŸ¾', 'ðŸ§‘ðŸ»â€ðŸ’»'];

export function SpeakingPracticeLivePage() {
  const [scenarios, setScenarios] = useState([]);
  const [scenarioId, setScenarioId] = useState('');
  const [session, setSession] = useState(null);
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [message, setMessage] = useState('I am learning English to communicate at work.');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedScenario = useMemo(
    () => scenarios.find((scenario) => scenario._id === scenarioId),
    [scenarioId, scenarios]
  );

  useEffect(() => {
    async function loadSpeaking() {
      try {
        const [scenarioData, sessionData] = await Promise.all([
          apiRequest('/speaking/scenarios'),
          apiRequest('/speaking/sessions')
        ]);
        const nextScenarios = scenarioData.scenarios || [];
        setScenarios(nextScenarios);
        setScenarioId(nextScenarios[0]?._id || '');
        setSession(sessionData.sessions?.[0] || null);
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadSpeaking();
  }, []);

  async function startSession() {
    if (!scenarioId) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest('/speaking/sessions', {
        method: 'POST',
        body: JSON.stringify({
          scenarioId,
          tutor: {
            avatar: avatars[selectedAvatar],
            name: selectedScenario?.tutor?.name || 'Emma'
          }
        })
      });
      setSession(result.session);
    } catch (startError) {
      setError(startError.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage() {
    if (!session?._id || !message.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest(`/speaking/sessions/${session._id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: message })
      });
      setSession(result.session);
      setMessage('');
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-enter space-y-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-sky-700">Speaking AI</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-sky-50 text-sky-700">
              <Mic2 size={24} aria-hidden="true" />
            </span>
            Luyá»‡n nÃ³i giao tiáº¿p AI
          </h2>
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">
            Chá»§ Ä‘á», nhÃ¢n váº­t, session há»™i thoáº¡i vÃ  Ä‘iá»ƒm luyá»‡n nÃ³i Ä‘á»u Ä‘Æ°á»£c lÆ°u trong MongoDB.
          </p>
        </div>
        <button
          type="button"
          onClick={startSession}
          disabled={loading}
          className="soft-shine inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 py-2 text-sm font-black text-white shadow-soft disabled:opacity-60"
        >
          <Play size={18} fill="currentColor" aria-hidden="true" />
          {loading ? 'Äang táº¡o buá»•i luyá»‡n...' : 'Báº¯t Ä‘áº§u luyá»‡n nÃ³i'}
        </button>
      </header>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">{error}</div>}

      <section className="glass-panel rounded-lg p-5">
        <div className="mx-auto mb-6 flex max-w-lg items-center justify-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-5 py-3 text-sm font-black text-emerald-700">
            <CheckCircle2 size={17} aria-hidden="true" />
            Chá»§ Ä‘á»
          </span>
          <span className="h-px flex-1 bg-zinc-200" />
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-5 py-3 text-sm font-black text-sky-700">
            <SlidersHorizontal size={17} aria-hidden="true" />
            NhÃ¢n váº­t
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {scenarios.map((scenario) => (
            <button
              key={scenario._id}
              type="button"
              onClick={() => setScenarioId(scenario._id)}
              className={`rounded-lg border px-4 py-2 text-sm font-black transition ${
                scenarioId === scenario._id
                  ? 'border-sky-300 bg-sky-50 text-sky-700'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:border-sky-200'
              }`}
            >
              {scenario.title}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="rounded-lg bg-zinc-50 p-5">
            <h3 className="text-lg font-black text-zinc-950">Thiáº¿t láº­p nhÃ¢n váº­t Ä‘á»“ng hÃ nh</h3>
            <p className="mt-1 text-sm font-semibold text-zinc-500">{selectedScenario?.description}</p>

            <div className="mt-5 grid grid-cols-4 gap-3 md:grid-cols-8 xl:grid-cols-4">
              {avatars.map((avatar, index) => (
                <button
                  key={`${avatar}-${index}`}
                  type="button"
                  onClick={() => setSelectedAvatar(index)}
                  className={`grid aspect-square place-items-center rounded-full text-3xl transition ${
                    selectedAvatar === index ? 'bg-sky-100 ring-4 ring-sky-300' : 'bg-white ring-1 ring-zinc-200 hover:ring-sky-200'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>

            {selectedScenario && (
              <div className="mt-5 rounded-lg bg-white p-4 shadow-sm">
                <p className="text-sm font-black text-zinc-500">TÃ¬nh huá»‘ng</p>
                <p className="mt-2 text-xl font-black text-zinc-950">{selectedScenario.title}</p>
                <p className="mt-1 text-sm font-semibold text-zinc-500">{selectedScenario.situation}</p>
              </div>
            )}
          </div>

          <div className="rounded-lg bg-zinc-50 p-5">
            <h3 className="text-lg font-black text-zinc-950">Session Ä‘ang luyá»‡n</h3>
            <div className="mt-4 h-72 space-y-3 overflow-y-auto rounded-lg bg-white p-4 shadow-sm">
              {(session?.messages || []).map((item, index) => (
                <div key={`${item.role}-${index}`} className={item.role === 'user' ? 'text-right' : 'text-left'}>
                  <span className={`inline-block max-w-[86%] rounded-lg px-3 py-2 text-sm font-semibold ${
                    item.role === 'user' ? 'bg-zinc-950 text-white' : 'bg-sky-50 text-sky-900'
                  }`}>
                    {item.text}
                  </span>
                  {item.feedbackVi && <p className="mt-1 text-xs font-bold text-emerald-700">{item.feedbackVi}</p>}
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
                className="min-h-12 flex-1 rounded-lg border border-zinc-200 px-4 font-semibold outline-none focus:border-sky-300"
                placeholder="NÃ³i hoáº·c nháº­p cÃ¢u tráº£ lá»i tiáº¿ng Anh..."
              />
              <button type="button" onClick={sendMessage} className="grid h-12 w-12 place-items-center rounded-lg bg-sky-600 text-white">
                <Send size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {[
                ['Pronunciation', session?.metrics?.pronunciation || 0],
                ['Grammar', session?.metrics?.grammar || 0],
                ['Fluency', session?.metrics?.fluency || 0]
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-white p-3 shadow-sm">
                  <p className="text-xs font-black text-zinc-500">{label}</p>
                  <p className="mt-1 text-2xl font-black text-sky-700">{value}%</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
```

## frontend/src/pages/speaking/SpeakingPracticePage.jsx

```jsx
import { CheckCircle2, Mic2, Play, SlidersHorizontal, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';

const avatars = ['ðŸ‘©ðŸ½', 'ðŸ‘¨ðŸ»â€ðŸ¦³', 'ðŸ‘©ðŸ¾â€âš•ï¸', 'ðŸ‘±â€â™€ï¸', 'ðŸ‘¨ðŸ»â€ðŸ³', 'ðŸ‘©ðŸ¿â€ðŸ’¼', 'ðŸ‘¨ðŸ¾', 'ðŸ§‘ðŸ»â€ðŸ’»', 'ðŸ§‘ðŸ¼â€ðŸ¦³', 'ðŸ‘µðŸ»'];
const voices = [
  { id: 'emma', name: 'Emma', accent: 'Má»¹ (US)', gender: 'Ná»¯', tone: 'bg-rose-50 text-rose-700' },
  { id: 'andrew', name: 'Andrew', accent: 'Má»¹ (US)', gender: 'Nam', tone: 'bg-sky-50 text-sky-700' },
  { id: 'sonia', name: 'Sonia', accent: 'Anh (UK)', gender: 'Ná»¯', tone: 'bg-violet-50 text-violet-700' },
  { id: 'oliver', name: 'Oliver', accent: 'Anh (UK)', gender: 'Nam', tone: 'bg-indigo-50 text-indigo-700' },
  { id: 'natasha', name: 'Natasha', accent: 'Ãšc (AU)', gender: 'Ná»¯', tone: 'bg-amber-50 text-amber-700' },
  { id: 'william', name: 'William', accent: 'Ãšc (AU)', gender: 'Nam', tone: 'bg-emerald-50 text-emerald-700' }
];

const scenarios = ['Giá»›i thiá»‡u báº£n thÃ¢n', 'Phá»ng váº¥n viá»‡c lÃ m', 'Du lá»‹ch sÃ¢n bay', 'Gá»i mÃ³n nhÃ  hÃ ng'];

export function SpeakingPracticePage({ topics }) {
  const [selectedAvatar, setSelectedAvatar] = useState(4);
  const [voiceId, setVoiceId] = useState('emma');
  const [scenario, setScenario] = useState(scenarios[0]);
  const [name, setName] = useState('SÆ° Tá»­ DÅ©ng Cáº£m');
  const selectedVoice = useMemo(() => voices.find((voice) => voice.id === voiceId), [voiceId]);

  return (
    <div className="page-enter space-y-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-sky-700">Speaking AI</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-sky-50 text-sky-700">
              <Mic2 size={24} aria-hidden="true" />
            </span>
            Luyá»‡n nÃ³i giao tiáº¿p AI
          </h2>
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">
            Chá»n chá»§ Ä‘á», chá»n báº¡n Ä‘á»“ng hÃ nh vÃ  báº¯t Ä‘áº§u trÃ² chuyá»‡n tiáº¿ng Anh theo ngá»¯ cáº£nh tháº­t.
          </p>
        </div>
        <button className="soft-shine inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 py-2 text-sm font-black text-white shadow-soft">
          <Play size={18} fill="currentColor" aria-hidden="true" />
          Báº¯t Ä‘áº§u luyá»‡n nÃ³i
        </button>
      </header>

      <section className="glass-panel rounded-lg p-5">
        <div className="mx-auto mb-6 flex max-w-lg items-center justify-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-5 py-3 text-sm font-black text-emerald-700">
            <CheckCircle2 size={17} aria-hidden="true" />
            Chá»§ Ä‘á»
          </span>
          <span className="h-px flex-1 bg-zinc-200" />
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-5 py-3 text-sm font-black text-sky-700">
            <SlidersHorizontal size={17} aria-hidden="true" />
            NhÃ¢n váº­t
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {scenarios.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setScenario(item)}
              className={`rounded-lg border px-4 py-2 text-sm font-black transition ${
                scenario === item ? 'border-sky-300 bg-sky-50 text-sky-700' : 'border-zinc-200 bg-white text-zinc-600 hover:border-sky-200'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="rounded-lg bg-zinc-50 p-5">
            <h3 className="text-lg font-black text-zinc-950">Thiáº¿t láº­p nhÃ¢n váº­t Ä‘á»“ng hÃ nh</h3>
            <p className="mt-1 text-sm font-semibold text-zinc-500">Avatar sáº½ Ä‘áº¡i diá»‡n cho AI tutor trong buá»•i nÃ³i.</p>

            <div className="mt-5 grid grid-cols-5 gap-3">
              {avatars.map((avatar, index) => (
                <button
                  key={`${avatar}-${index}`}
                  type="button"
                  onClick={() => setSelectedAvatar(index)}
                  className={`grid aspect-square place-items-center rounded-full text-3xl transition ${
                    selectedAvatar === index
                      ? 'bg-sky-100 ring-4 ring-sky-300'
                      : 'bg-white ring-1 ring-zinc-200 hover:ring-sky-200'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>

            <label className="mt-6 block text-sm font-black text-zinc-700">
              TÃªn nhÃ¢n váº­t AI
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-2 min-h-12 w-full rounded-lg border border-zinc-200 bg-white px-4 py-2 font-bold text-zinc-950 outline-none focus:border-sky-300"
              />
            </label>

            <div className="mt-5 rounded-lg bg-white p-4 shadow-sm">
              <p className="text-sm font-black text-zinc-500">Buá»•i luyá»‡n hÃ´m nay</p>
              <p className="mt-2 text-xl font-black text-zinc-950">{scenario}</p>
              <p className="mt-1 text-sm font-semibold text-zinc-500">AI: {name} Â· Giá»ng {selectedVoice?.name}</p>
            </div>
          </div>

          <div className="rounded-lg bg-zinc-50 p-5">
            <h3 className="text-lg font-black text-zinc-950">Chá»n giá»ng Ä‘á»c & quá»‘c gia</h3>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {voices.map((voice) => (
                <button
                  key={voice.id}
                  type="button"
                  onClick={() => setVoiceId(voice.id)}
                  className={`interactive-card flex min-h-20 items-center justify-between rounded-lg border bg-white px-4 py-3 text-left ${
                    voiceId === voice.id ? 'border-sky-300 ring-4 ring-sky-100' : 'border-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`grid h-10 w-10 place-items-center rounded-lg ${voice.tone}`}>{voice.gender === 'Ná»¯' ? 'â™€' : 'â™‚'}</span>
                    <div>
                      <p className="font-black text-zinc-950">{voice.name}</p>
                      <p className="text-xs font-bold text-zinc-500">{voice.accent} Â· {voice.gender}</p>
                    </div>
                  </div>
                  <Volume2 size={17} className="text-zinc-400" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {topics.slice(0, 3).map((topic) => (
            <div key={topic.id} className="interactive-card rounded-lg border border-zinc-200 bg-white p-4">
              <span className="text-3xl">{topic.icon}</span>
              <p className="mt-3 font-black text-zinc-950">{topic.name}</p>
              <p className="mt-1 text-sm font-semibold text-zinc-500">{topic.nameVi}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
```

## frontend/src/pages/speaking/SpeakingPracticeVoicePage.jsx

```jsx
import { Mic, Play, Send, Square, Trash2, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js';
import { speakText, stopSpeaking } from '../../services/speechService.js';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

const avatars = ['Teacher', 'Coach', 'Guide', 'Friend', 'Interviewer', 'Agent'];

export function SpeakingPracticeVoicePage() {
  const { language, t } = useSettings();
  const [scenarios, setScenarios] = useState([]);
  const [scenarioId, setScenarioId] = useState('');
  const [session, setSession] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const selectedScenario = useMemo(() => scenarios.find((scenario) => scenario._id === scenarioId), [scenarioId, scenarios]);

  const { listening, speechError, toggle, stop } = useSpeechRecognition({
    language,
    onResult: (transcript) => setMessage(transcript)
  });

  function playText(text) {
    speakText(text, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false)
    });
  }

  function stopAudio() {
    stopSpeaking();
    setSpeaking(false);
  }

  useEffect(() => {
    async function loadSpeaking() {
      try {
        const [scenarioData, sessionData] = await Promise.all([
          apiRequest('/speaking/scenarios'),
          apiRequest('/speaking/sessions')
        ]);
        const nextScenarios = scenarioData.scenarios || [];
        setScenarios(nextScenarios);
        setScenarioId(nextScenarios[0]?._id || '');
        setSessions(sessionData.sessions || []);
        setSession(sessionData.sessions?.[0] || null);
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadSpeaking();
  }, []);

  async function startSession() {
    if (!scenarioId) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest('/speaking/sessions', {
        method: 'POST',
        body: JSON.stringify({
          scenarioId,
          tutor: {
            avatar: avatars[selectedAvatar],
            name: selectedScenario?.tutor?.name || 'Emma'
          }
        })
      });
      setSession(result.session);
      setSessions((current) => [result.session, ...current.filter((item) => item._id !== result.session._id)]);
    } catch (startError) {
      setError(startError.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage() {
    if (!session?._id) {
      await startSession();
      return;
    }

    if (!message.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest(`/speaking/sessions/${session._id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: message.trim() })
      });
      setSession(result.session);
      setSessions((current) => current.map((item) => (item._id === result.session._id ? result.session : item)));
      const lastAi = [...(result.session.messages || [])].reverse().find((item) => item.role === 'ai');
      if (lastAi?.text) playText(lastAi.text);
      setMessage('');
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteSession(sessionId) {
    await apiRequest(`/speaking/sessions/${sessionId}`, { method: 'DELETE' });
    const nextSessions = sessions.filter((item) => item._id !== sessionId);
    setSessions(nextSessions);
    if (session?._id === sessionId) {
      setSession(nextSessions[0] || null);
    }
  }

  return (
    <div className="page-enter space-y-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-sky-700">{t('speaking.eyebrow')}</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950 dark:text-white">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-sky-50 text-sky-700">
              <Mic size={24} aria-hidden="true" />
            </span>
            {t('speaking.title')}
          </h2>
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">{t('speaking.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={startSession}
          disabled={loading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 text-sm font-black text-white disabled:opacity-60"
        >
          <Play size={18} fill="currentColor" aria-hidden="true" />
          {session ? t('speaking.newSession') : t('speaking.startSession')}
        </button>
      </header>

      {(error || speechError) && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">{error || speechError}</div>}

      <section className="glass-panel rounded-lg p-5">
        <div className="flex flex-wrap gap-2">
          {scenarios.map((scenario) => (
            <button
              key={scenario._id}
              type="button"
              onClick={() => setScenarioId(scenario._id)}
              className={`rounded-lg border px-4 py-2 text-sm font-black transition ${
                scenarioId === scenario._id ? 'border-sky-300 bg-sky-50 text-sky-700' : 'border-zinc-200 bg-white text-zinc-600 hover:border-sky-200'
              }`}
            >
              {cleanText(scenario.title)}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)_300px]">
          <div className="rounded-lg bg-zinc-50 p-5 dark:bg-zinc-900">
            <h3 className="text-lg font-black text-zinc-950 dark:text-white">{t('speaking.companion')}</h3>
            <p className="mt-1 text-sm font-semibold text-zinc-500">{cleanText(selectedScenario?.description)}</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {avatars.map((avatar, index) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => setSelectedAvatar(index)}
                  className={`rounded-lg border px-3 py-3 text-sm font-black ${
                    selectedAvatar === index ? 'border-sky-300 bg-sky-50 text-sky-700' : 'border-zinc-200 bg-white text-zinc-700'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-zinc-50 p-5 dark:bg-zinc-900">
            <div className="h-80 space-y-3 overflow-y-auto rounded-lg bg-white p-4 shadow-sm dark:bg-zinc-950">
              {(session?.messages || []).map((item, index) => (
                <div key={`${item.role}-${index}`} className={item.role === 'user' ? 'text-right' : 'text-left'}>
                  <div className={`inline-flex max-w-[88%] items-start gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${
                    item.role === 'user' ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950' : 'bg-sky-50 text-sky-900'
                  }`}>
                    <span>{cleanText(item.text)}</span>
                    {item.role === 'ai' && (
                      <button type="button" onClick={() => (speaking ? stopAudio() : playText(item.text))} className="mt-0.5 shrink-0 text-sky-700" title={speaking ? 'Stop' : t('common.listenAgain')}>
                        {speaking ? <Square size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
                      </button>
                    )}
                  </div>
                  {item.feedbackVi && <p className="mt-1 text-xs font-bold text-emerald-700">{cleanText(item.feedbackVi)}</p>}
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={listening ? stop : toggle}
                className={`grid h-12 w-12 place-items-center rounded-lg text-white ${listening ? 'bg-rose-600' : 'bg-sky-600'}`}
                title={listening ? t('speaking.micOff') : t('speaking.micOn')}
              >
                {listening ? <Square size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
              </button>
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
                className="min-h-12 flex-1 rounded-lg border border-zinc-200 px-4 font-semibold outline-none focus:border-sky-300 dark:bg-zinc-950"
                placeholder={listening ? t('speaking.listening') : t('speaking.inputPlaceholder')}
              />
              <button type="button" onClick={sendMessage} className="grid h-12 w-12 place-items-center rounded-lg bg-sky-600 text-white">
                <Send size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {[
                [t('common.pronunciation'), session?.metrics?.pronunciation || 0],
                [t('common.grammar'), session?.metrics?.grammar || 0],
                [t('common.fluency'), session?.metrics?.fluency || 0]
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-white p-3 shadow-sm dark:bg-zinc-950">
                  <p className="text-xs font-black text-zinc-500">{label}</p>
                  <p className="mt-1 text-2xl font-black text-sky-700">{value}%</p>
                </div>
              ))}
            </div>
          </div>

          <aside className="rounded-lg bg-zinc-50 p-5 dark:bg-zinc-900">
            <h3 className="text-lg font-black text-zinc-950 dark:text-white">{language === 'en' ? 'Speaking history' : 'Lich su luyen noi'}</h3>
            <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {sessions.map((item) => (
                <div key={item._id} className={`flex items-center gap-2 rounded-lg border p-2 ${session?._id === item._id ? 'border-sky-300 bg-sky-50' : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950'}`}>
                  <button type="button" onClick={() => setSession(item)} className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm font-black text-zinc-950 dark:text-white">{cleanText(item.scenario?.title || item.tutorSnapshot?.name || 'Speaking session')}</p>
                    <p className="text-xs font-bold text-zinc-500">{item.messages?.length || 0} messages</p>
                  </button>
                  <button type="button" onClick={() => deleteSession(item._id)} className="grid h-8 w-8 place-items-center rounded-lg bg-rose-50 text-rose-700">
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
```

## frontend/src/pages/study/StudyFocusPage.jsx

```jsx
import { ArrowLeft, BookOpenCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Flashcard } from '../../components/Flashcard.jsx';
import { TopicCard } from '../../components/TopicCard.jsx';
import { VocabularyCard } from '../../components/VocabularyCard.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { cleanText } from '../../utils/text.js';

export function StudyFocusPage({
  topics,
  vocabulary,
  selectedTopicId,
  setSelectedTopicId,
  favorites,
  onToggleFavorite,
  onRateWord
}) {
  const { user } = useAuth();
  const { language, t } = useSettings();
  const [mode, setMode] = useState(selectedTopicId ? 'detail' : 'topics');
  const [notes, setNotes] = useState({});
  const selectedTopic = topics.find((topic) => topic.id === selectedTopicId) || topics[0];
  const words = vocabulary[selectedTopic?.id] || [];
  const noteKey = useMemo(() => `studyNotes:${user?.id || 'guest'}`, [user?.id]);
  const labels = {
    vi: {
      notesTitle: 'Note hoc thong minh',
      notesHint: 'Ghi mnemonic, loi hay quen, vi du rieng hoac lien ket Memory Palace cho tung tu.',
      placeholder: 'Vi du: Chair nghe gan "che", minh ngoi tren ghe de che nang...',
      saved: 'Tu dong luu tren may nay'
    },
    en: {
      notesTitle: 'Smart study notes',
      notesHint: 'Write mnemonics, common mistakes, personal examples, or Memory Palace links for each word.',
      placeholder: 'Example: Link this word to my desk corner...',
      saved: 'Autosaved on this device'
    }
  }[language];

  useEffect(() => {
    try {
      setNotes(JSON.parse(localStorage.getItem(noteKey) || '{}'));
    } catch {
      setNotes({});
    }
  }, [noteKey]);

  function updateNote(wordId, value) {
    setNotes((current) => {
      const next = { ...current, [wordId]: value };
      localStorage.setItem(noteKey, JSON.stringify(next));
      return next;
    });
  }

  function openTopic(topicId) {
    setSelectedTopicId(topicId);
    setMode('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (mode === 'topics') {
    return (
      <div className="space-y-6">
        <header>
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">{t('study.eyebrow')}</p>
          <h2 className="mt-1 text-3xl font-black text-zinc-950 dark:text-white">{t('study.title')}</h2>
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">{t('study.subtitle')}</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {topics.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              wordCount={vocabulary[topic.id]?.length || 0}
              active={selectedTopic?.id === topic.id}
              onClick={() => openTopic(topic.id)}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <button
            type="button"
            onClick={() => setMode('topics')}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-black text-zinc-700 shadow-sm hover:bg-zinc-50"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            {t('study.backToTopics')}
          </button>
          <h2 className="mt-4 flex items-center gap-3 text-3xl font-black text-zinc-950 dark:text-white">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <BookOpenCheck size={24} aria-hidden="true" />
            </span>
            {cleanText(selectedTopic?.name)}
          </h2>
          <p className="mt-2 text-base font-semibold text-zinc-500">{cleanText(selectedTopic?.nameVi)}</p>
        </div>
        <span className="inline-flex min-h-11 items-center rounded-lg bg-emerald-50 px-4 text-sm font-black text-emerald-700">
          {t('study.wordCount', { count: words.length })}
        </span>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <Flashcard words={words} onRate={onRateWord} />

        <section className="grid gap-4 md:grid-cols-2">
          {words.map((word) => (
            <div key={word.id} className="space-y-3">
              <VocabularyCard
                word={word}
                favorite={favorites.includes(word.id)}
                onToggleFavorite={() => onToggleFavorite(word.id)}
              />
              <div className="rounded-lg border border-emerald-100 bg-emerald-50/70 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-sm font-black text-emerald-800">{labels.notesTitle}</p>
                  <span className="text-[11px] font-bold text-emerald-700">{labels.saved}</span>
                </div>
                <p className="mb-2 text-xs font-semibold leading-5 text-emerald-800/80">{labels.notesHint}</p>
                <textarea
                  value={notes[word.id] || ''}
                  onChange={(event) => updateNote(word.id, event.target.value)}
                  placeholder={labels.placeholder}
                  className="min-h-24 w-full resize-none rounded-lg border border-emerald-200 bg-white p-3 text-sm font-semibold text-zinc-800 outline-none focus:border-emerald-400"
                />
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
```

## frontend/src/pages/study/StudyPage.jsx

```jsx
import { Flashcard } from '../../components/Flashcard.jsx';
import { TopicCard } from '../../components/TopicCard.jsx';
import { VocabularyCard } from '../../components/VocabularyCard.jsx';

export function StudyPage({
  topics,
  vocabulary,
  selectedTopicId,
  setSelectedTopicId,
  favorites,
  onToggleFavorite,
  onRateWord
}) {
  const selectedTopic = topics.find((topic) => topic.id === selectedTopicId) || topics[0];
  const words = vocabulary[selectedTopic.id] || [];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Active Recall</p>
        <h2 className="mt-1 text-3xl font-bold text-zinc-950">Há»c tá»« vá»±ng theo chá»§ Ä‘á»</h2>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {topics.map((topic) => (
          <TopicCard
            key={topic.id}
            topic={topic}
            wordCount={vocabulary[topic.id]?.length || 0}
            active={selectedTopic.id === topic.id}
            onClick={() => setSelectedTopicId(topic.id)}
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Flashcard words={words} onRate={onRateWord} />

        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-zinc-950">{selectedTopic.name}</h3>
              <p className="text-sm font-medium text-zinc-500">{selectedTopic.nameVi}</p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
              {words.length} tá»«
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {words.map((word) => (
              <VocabularyCard
                key={word.id}
                word={word}
                favorite={favorites.includes(word.id)}
                onToggleFavorite={() => onToggleFavorite(word.id)}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
```

## frontend/src/pages/writing/WritingPracticeLivePage.jsx

```jsx
import { CheckCircle2, PenLine, Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

export function WritingPracticeLivePage() {
  const { language, t } = useSettings();
  const [prompts, setPrompts] = useState([]);
  const [promptId, setPromptId] = useState('');
  const [text, setText] = useState('I want improve my English because I need talk with customer.');
  const [submission, setSubmission] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedPrompt = useMemo(() => prompts.find((prompt) => prompt._id === promptId), [promptId, prompts]);
  const score = submission?.score || Math.min(96, 52 + Math.round(text.length / 3));

  useEffect(() => {
    async function loadWriting() {
      try {
        const [promptData, submissionData] = await Promise.all([
          apiRequest('/writing/prompts'),
          apiRequest('/writing/submissions')
        ]);
        const nextPrompts = promptData.prompts || [];
        setPrompts(nextPrompts);
        setPromptId(nextPrompts[0]?._id || '');
        setSubmissions(submissionData.submissions || []);
        setSubmission(submissionData.submissions?.[0] || null);
        if (submissionData.submissions?.[0]?.text) {
          setText(submissionData.submissions[0].text);
        }
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadWriting();
  }, []);

  async function submitWriting() {
    if (!promptId || !text.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest('/writing/submissions', {
        method: 'POST',
        body: JSON.stringify({ promptId, text })
      });
      setSubmission(result.submission);
      setSubmissions((current) => [result.submission, ...current.filter((item) => item._id !== result.submission._id)]);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteSubmission(submissionId) {
    await apiRequest(`/writing/submissions/${submissionId}`, { method: 'DELETE' });
    const nextSubmissions = submissions.filter((item) => item._id !== submissionId);
    setSubmissions(nextSubmissions);
    if (submission?._id === submissionId) {
      setSubmission(nextSubmissions[0] || null);
      setText(nextSubmissions[0]?.text || '');
    }
  }

  function openSubmission(item) {
    setSubmission(item);
    setText(item.text || '');
    if (item.prompt?._id) {
      setPromptId(item.prompt._id);
    }
  }

  return (
    <div className="page-enter space-y-6">
      <header>
        <p className="text-sm font-black uppercase tracking-wide text-violet-700">{t('writing.eyebrow')}</p>
        <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-violet-50 text-violet-700">
            <PenLine size={24} aria-hidden="true" />
          </span>
          {t('writing.title')}
        </h2>
      </header>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">{error}</div>}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="glass-panel rounded-lg p-5">
          <div className="flex flex-wrap gap-2">
            {prompts.map((prompt) => (
              <button
                key={prompt._id}
                type="button"
                onClick={() => setPromptId(prompt._id)}
                className={`rounded-lg border px-4 py-2 text-sm font-black ${
                  promptId === prompt._id
                    ? 'border-violet-300 bg-violet-50 text-violet-700'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-violet-200'
                }`}
              >
                {cleanText(prompt.title)}
              </button>
            ))}
          </div>

          {selectedPrompt && (
            <div className="mt-4 rounded-lg bg-violet-50 p-4">
              <p className="text-sm font-black text-violet-800">
                {cleanText(selectedPrompt.level)} - {t('writing.targetWords', { count: selectedPrompt.targetWords })}
              </p>
              <p className="mt-1 text-sm font-semibold text-violet-700">{cleanText(selectedPrompt.description)}</p>
            </div>
          )}

          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="mt-5 min-h-[360px] w-full resize-none rounded-lg border border-zinc-200 bg-white p-4 text-base font-semibold leading-7 text-zinc-800 outline-none focus:border-violet-300"
          />
          <button
            type="button"
            onClick={submitWriting}
            disabled={loading}
            className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 font-black text-white disabled:opacity-60"
          >
            <Sparkles size={18} aria-hidden="true" />
            {loading ? t('writing.submitting') : t('writing.submit')}
          </button>
        </section>

        <aside className="space-y-4">
          <section className="glass-panel rounded-lg p-5">
            <h3 className="text-lg font-black text-zinc-950">{language === 'en' ? 'Writing history' : 'Lich su luyen viet'}</h3>
            <div className="mt-4 max-h-56 space-y-2 overflow-y-auto pr-1">
              {submissions.map((item) => (
                <div key={item._id} className={`flex items-center gap-2 rounded-lg border p-2 ${submission?._id === item._id ? 'border-violet-300 bg-violet-50' : 'border-zinc-200 bg-white'}`}>
                  <button type="button" onClick={() => openSubmission(item)} className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm font-black text-zinc-950">{cleanText(item.prompt?.title || item.band || 'Writing')}</p>
                    <p className="text-xs font-bold text-zinc-500">{item.score || 0} pts Â· {item.wordCount || 0} words</p>
                  </button>
                  <button type="button" onClick={() => deleteSubmission(item._id)} className="grid h-8 w-8 place-items-center rounded-lg bg-rose-50 text-rose-700">
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-panel rounded-lg p-5">
            <h3 className="text-lg font-black text-zinc-950">{t('writing.draftScore')}</h3>
            <p className="mt-4 text-5xl font-black text-violet-700">{score}</p>
            <p className="mt-2 text-sm font-semibold text-zinc-500">
              {cleanText(submission?.band || 'Demo')} - {t('writing.words', { count: submission?.wordCount || 0 })}
            </p>
          </section>

          <section className="glass-panel rounded-lg p-5">
            <h3 className="text-lg font-black text-zinc-950">{t('writing.suggestions')}</h3>
            <p className="mt-3 text-sm font-semibold leading-6 text-zinc-600">
              {cleanText(submission?.feedback?.summaryVi) || t('writing.fallback')}
            </p>
            <div className="mt-4 space-y-3">
              {(submission?.feedback?.corrections || []).map((item) => (
                <div key={`${item.original}-${item.suggestion}`} className="flex gap-3 rounded-lg bg-emerald-50 px-3 py-3 text-sm font-bold text-emerald-800">
                  <CheckCircle2 size={18} className="shrink-0" aria-hidden="true" />
                  <span>
                    <span className="text-rose-700">{cleanText(item.original)}</span>
                    {' -> '}
                    {cleanText(item.suggestion)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
```

## frontend/src/pages/writing/WritingPracticePage.jsx

```jsx
import { CheckCircle2, PenLine, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';

export function WritingPracticePage() {
  const [text, setText] = useState('I want improve my English because I need talk with customer.');
  const score = useMemo(() => Math.min(96, 52 + Math.round(text.length / 3)), [text.length]);

  return (
    <div className="page-enter space-y-6">
      <header>
        <p className="text-sm font-black uppercase tracking-wide text-violet-700">Writing AI</p>
        <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-violet-50 text-violet-700">
            <PenLine size={24} aria-hidden="true" />
          </span>
          Luyá»‡n viáº¿t vá»›i pháº£n há»“i AI
        </h2>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="glass-panel rounded-lg p-5">
          <div className="flex flex-wrap gap-2">
            {['Email cÃ´ng viá»‡c', 'IELTS Part 1', 'Nháº­t kÃ½ 5 cÃ¢u', 'MÃ´ táº£ tranh'].map((item) => (
              <button key={item} className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-black text-zinc-700 hover:border-violet-200 hover:bg-violet-50">
                {item}
              </button>
            ))}
          </div>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="mt-5 min-h-[360px] w-full resize-none rounded-lg border border-zinc-200 bg-white p-4 text-base font-semibold leading-7 text-zinc-800 outline-none focus:border-violet-300"
          />
          <button className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 font-black text-white">
            <Sparkles size={18} aria-hidden="true" />
            AI sá»­a bÃ i
          </button>
        </section>

        <aside className="space-y-4">
          <section className="glass-panel rounded-lg p-5">
            <h3 className="text-lg font-black text-zinc-950">Äiá»ƒm báº£n nhÃ¡p</h3>
            <p className="mt-4 text-5xl font-black text-violet-700">{score}</p>
            <p className="mt-2 text-sm font-semibold text-zinc-500">Táº­p trung sá»­a grammar vÃ  collocation.</p>
          </section>
          <section className="glass-panel rounded-lg p-5">
            <h3 className="text-lg font-black text-zinc-950">Gá»£i Ã½ sá»­a</h3>
            <div className="mt-4 space-y-3">
              {[
                'I want to improve my English.',
                'I need to talk with customers.',
                'because I need to communicate with customers'
              ].map((item) => (
                <div key={item} className="flex gap-3 rounded-lg bg-emerald-50 px-3 py-3 text-sm font-bold text-emerald-800">
                  <CheckCircle2 size={18} className="shrink-0" aria-hidden="true" />
                  {item}
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
```

