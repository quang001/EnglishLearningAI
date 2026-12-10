import { useEffect, useMemo, useState } from 'react';
import { AppSidebar } from '../components/AppSidebar.jsx';
import { AppTopNav } from '../components/AppTopNav.jsx';
import { AuthProvider, useAuth } from '../features/auth/AuthContext.jsx';
import { AuthModal } from '../features/auth/AuthModal.jsx';
import { GuestGate } from '../features/auth/GuestGate.jsx';
import { SettingsProvider } from '../features/settings/SettingsContext.jsx';
import { AiCoachProactivePage } from '../pages/coach/AiCoachProactivePage.jsx';
import { AiConversationSpeechPage } from '../pages/conversation/AiConversationSpeechPage.jsx';
import { CommunitySocialPage } from '../pages/community/CommunitySocialPage.jsx';
import { DashboardPage } from '../pages/dashboard/DashboardPage.jsx';
import { ExplorePage } from '../pages/explore/ExplorePage.jsx';
import { MemoryPalaceModePage } from '../pages/memory-palace/MemoryPalaceModePage.jsx';
import { RankingPage } from '../pages/ranking/RankingPage.jsx';
import { ReviewPage } from '../pages/review/ReviewPage.jsx';
import { SettingsPage } from '../pages/settings/SettingsPage.jsx';
import { MySetsPage } from '../pages/sets/MySetsPage.jsx';
import { SpeakingPracticeVoicePage } from '../pages/speaking/SpeakingPracticeVoicePage.jsx';
import { StudyFocusPage } from '../pages/study/StudyFocusPage.jsx';
import { WritingPracticeLivePage } from '../pages/writing/WritingPracticeLivePage.jsx';
import { apiRequest } from '../utils/api.js';
import { scheduleNextReview } from '../utils/srs.js';

const topicColors = ['emerald', 'indigo', 'rose', 'amber', 'sky', 'violet'];

function asId(value) {
  if (!value) return '';
  if (typeof value === 'object') return String(value._id || value.id || '');
  return String(value);
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeTopic(topic, index = 0) {
  const id = asId(topic);
  return {
    ...topic,
    id,
    _id: topic?._id || id,
    name: topic?.name || 'Vocabulary',
    nameVi: topic?.nameVi || topic?.description || topic?.name || 'Vocabulary',
    icon: topic?.icon || 'ABC',
    color: topic?.color || topicColors[index % topicColors.length],
    source: topic?.source || 'system',
    order: topic?.order ?? index,
    wordCount: Number(topic?.wordCount || 0)
  };
}

function normalizeWord(word, fallbackTopicId = '') {
  const id = asId(word) || `${fallbackTopicId}-${slugify(word?.word) || Date.now()}`;
  const topicId = asId(word?.topicId || word?.topic || word?.set) || fallbackTopicId;

  return {
    ...word,
    id,
    _id: word?._id || id,
    topicId,
    word: word?.word || '',
    ipa: word?.ipa || '',
    meaningVi: word?.meaningVi || word?.meaning || '',
    example: word?.example || '',
    partOfSpeech: word?.partOfSpeech || '',
    image: word?.image || 'ABC',
    source: word?.source || 'system'
  };
}

function normalizeSet(set, words = []) {
  const id = asId(set);
  const normalizedWords = words.map((word) => normalizeWord(word, id));

  return {
    ...set,
    id,
    _id: set?._id || id,
    title: set?.title || 'Untitled set',
    description: set?.description || '',
    visibility: set?.visibility === 'public' ? 'public' : 'private',
    wordCount: Number(set?.wordCount ?? normalizedWords.length),
    words: normalizedWords
  };
}

function normalizeCard(card) {
  const vocabulary = card?.vocabulary && typeof card.vocabulary === 'object' ? normalizeWord(card.vocabulary) : null;
  const wordId = vocabulary?.id || asId(card?.wordId || card?.vocabulary || card?.vocabularyId);

  return {
    ...card,
    id: asId(card) || wordId,
    wordId,
    vocabulary,
    repetitions: card?.repetitions ?? 0,
    interval: card?.interval ?? 0,
    easeFactor: card?.easeFactor ?? 2.5,
    lastRating: card?.lastRating || 'normal',
    dueAt: card?.dueAt || new Date().toISOString(),
    favorite: Boolean(card?.favorite)
  };
}

function normalizeStats(stats) {
  return {
    learnedWords: Number(stats?.learnedWords || 0),
    totalWords: Number(stats?.totalWords || 0),
    dueToday: Number(stats?.dueToday || 0),
    accuracy: Number(stats?.accuracy || 0),
    topicCount: Number(stats?.topicCount || 0),
    weakTopics: Array.isArray(stats?.weakTopics) ? stats.weakTopics : []
  };
}

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [view, setView] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [reviewCards, setReviewCards] = useState({});
  const [customSets, setCustomSets] = useState([]);
  const [activeSetId, setActiveSetId] = useState('');
  const [systemTopics, setSystemTopics] = useState([]);
  const [systemVocabulary, setSystemVocabulary] = useState({});
  const [serverStats, setServerStats] = useState(null);

  useEffect(() => {
    let alive = true;

    async function loadPublicVocabulary() {
      try {
        const topicResult = await apiRequest('/topics');
        const nextTopics = (topicResult.topics || []).map((topic, index) => normalizeTopic(topic, index));
        if (!nextTopics.length) return;

        const vocabularyPairs = await Promise.all(
          nextTopics.map(async (topic) => {
            try {
              const result = await apiRequest(`/topics/${topic.id}/vocabulary`);
              return [topic.id, (result.vocabulary || []).map((word) => normalizeWord(word, topic.id))];
            } catch (error) {
              console.warn(`Could not load vocabulary for topic ${topic.id}`, error);
              return [topic.id, []];
            }
          })
        );

        if (!alive) return;
        const nextVocabulary = Object.fromEntries(vocabularyPairs);
        setSystemTopics(nextTopics);
        setSystemVocabulary(nextVocabulary);
        setSelectedTopicId((current) => (nextVocabulary[current] ? current : nextTopics[0]?.id || current));
      } catch (error) {
        console.warn('Could not load vocabulary from the API.', error);
      }
    }

    loadPublicVocabulary();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;

    if (!isAuthenticated) {
      setCustomSets([]);
      setActiveSetId('');
      setServerStats(null);
      setReviewCards({});
      setFavorites([]);
      return () => {
        alive = false;
      };
    }

    async function loadPrivateLearningData() {
      const [statsResult, dueResult, setsResult] = await Promise.allSettled([
        apiRequest('/study/stats'),
        apiRequest('/study/due'),
        apiRequest('/sets?scope=mine')
      ]);

      if (!alive) return;

      if (statsResult.status === 'fulfilled') {
        setServerStats(normalizeStats(statsResult.value.stats));
      }

      if (dueResult.status === 'fulfilled') {
        const cards = (dueResult.value.dueCards || []).map(normalizeCard);
        setReviewCards(Object.fromEntries(cards.map((card) => [card.wordId, card])));
        setFavorites(cards.filter((card) => card.favorite).map((card) => card.wordId));
      }

      if (setsResult.status === 'fulfilled') {
        const setSummaries = setsResult.value.sets || [];
        const details = await Promise.all(
          setSummaries.map(async (set) => {
            const id = asId(set);
            try {
              return await apiRequest(`/sets/${id}`);
            } catch (error) {
              console.warn(`Could not load set detail ${id}`, error);
              return { set, words: [] };
            }
          })
        );

        if (!alive) return;
        const nextSets = details.map((detail) => normalizeSet(detail.set, detail.words || []));
        setCustomSets(nextSets);
        setActiveSetId((current) => (nextSets.some((set) => set.id === current) ? current : nextSets[0]?.id || ''));
      }
    }

    loadPrivateLearningData();
    return () => {
      alive = false;
    };
  }, [isAuthenticated]);

  const customTopics = useMemo(
    () =>
      customSets.map((set, index) => ({
        id: set.id,
        name: set.title,
        nameVi: set.description || set.title,
        icon: 'Folder',
        color: topicColors[index % topicColors.length],
        description: set.description,
        source: 'user',
        order: 1000 + index,
        wordCount: set.words.length
      })),
    [customSets]
  );

  const customVocabulary = useMemo(() => Object.fromEntries(customSets.map((set) => [set.id, set.words])), [customSets]);
  const studyTopics = useMemo(() => [...systemTopics, ...customTopics], [customTopics, systemTopics]);
  const studyVocabulary = useMemo(() => ({ ...systemVocabulary, ...customVocabulary }), [customVocabulary, systemVocabulary]);
  const allStudyWords = useMemo(() => Object.values(studyVocabulary).flat(), [studyVocabulary]);
  const wordById = useMemo(() => Object.fromEntries(allStudyWords.map((word) => [word.id, word])), [allStudyWords]);

  const wordTopicById = useMemo(() => {
    const entries = [];
    Object.entries(studyVocabulary).forEach(([topicId, words]) => {
      words.forEach((word) => entries.push([word.id, topicId]));
    });
    return Object.fromEntries(entries);
  }, [studyVocabulary]);

  const computedStats = useMemo(() => {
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
        if (!topic) return;

        weakMap.set(topic.id, {
          id: topic.id,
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
      topicCount: studyTopics.length,
      weakTopics: [...weakMap.values()].sort((a, b) => b.count - a.count)
    };
  }, [allStudyWords.length, reviewCards, studyTopics, wordTopicById]);

  const stats = useMemo(
    () => ({ ...computedStats, ...(serverStats || {}), weakTopics: serverStats?.weakTopics || computedStats.weakTopics }),
    [computedStats, serverStats]
  );

  const dueWords = useMemo(() => {
    return Object.values(reviewCards)
      .filter((card) => new Date(card.dueAt) <= new Date())
      .map((card) => wordById[card.wordId] || card.vocabulary)
      .filter(Boolean);
  }, [reviewCards, wordById]);

  const upcomingCards = useMemo(() => {
    return Object.values(reviewCards).sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
  }, [reviewCards]);

  const toggleFavorite = (wordId) => {
    setFavorites((current) => (current.includes(wordId) ? current.filter((id) => id !== wordId) : [...current, wordId]));

    if (isAuthenticated) {
      apiRequest(`/study/favorite/${wordId}`, { method: 'PATCH' })
        .then((result) => {
          setFavorites((current) => {
            const exists = current.includes(wordId);
            if (result.favorite && !exists) return [...current, wordId];
            if (!result.favorite && exists) return current.filter((id) => id !== wordId);
            return current;
          });
        })
        .catch((error) => console.warn('Could not sync favorite state.', error));
    }
  };

  const rateWord = (word, rating) => {
    setReviewCards((current) => {
      const existing = current[word.id] || {
        wordId: word.id,
        vocabulary: word,
        repetitions: 0,
        interval: 0,
        easeFactor: 2.5,
        dueAt: new Date().toISOString()
      };

      return {
        ...current,
        [word.id]: { ...scheduleNextReview(existing, rating), vocabulary: word }
      };
    });

    if (isAuthenticated) {
      apiRequest('/study/rate', {
        method: 'POST',
        body: JSON.stringify({ vocabularyId: word.id, rating })
      })
        .then((result) => {
          const card = normalizeCard(result.card);
          setReviewCards((current) => ({ ...current, [card.wordId]: card }));
        })
        .catch((error) => console.warn('Could not sync review rating.', error));
    }
  };

  const createCustomSet = async (form) => {
    const draft = {
      title: form.title.trim(),
      description: form.description.trim(),
      visibility: form.visibility
    };
    const result = await apiRequest('/sets', {
      method: 'POST',
      body: JSON.stringify(draft)
    });
    const nextSet = normalizeSet(result.set, []);

    setCustomSets((current) => [...current, nextSet]);
    setActiveSetId(nextSet.id);
    setSelectedTopicId(nextSet.id);
    return nextSet;
  };

  const addWordToCustomSet = async (setId, form) => {
    const draft = {
      word: form.word.trim(),
      ipa: form.ipa.trim(),
      meaningVi: form.meaningVi.trim(),
      example: form.example.trim(),
      partOfSpeech: form.partOfSpeech.trim(),
      image: form.image.trim() || 'ABC'
    };
    const result = await apiRequest(`/sets/${setId}/words`, {
      method: 'POST',
      body: JSON.stringify(draft)
    });
    const nextWord = normalizeWord(result.vocabulary, setId);

    setCustomSets((current) =>
      current.map((set) => (set.id === setId ? { ...set, words: [...set.words, nextWord], wordCount: set.words.length + 1 } : set))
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
    <div className="app-shell">
      <div id="theme-curtain" className="theme-curtain" aria-hidden="true" />
      <AppTopNav
        view={view}
        setView={setView}
        stats={stats}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((value) => !value)}
      />
      <div className="layout">
        <AppSidebar view={view} setView={setView} stats={stats} collapsed={sidebarCollapsed} />
        <main className="main">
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
            {view === 'ranking' && <RankingPage />}
            {view === 'settings' && <SettingsPage stats={stats} setCount={customSets.length} />}
            {view === 'writing' && <WritingPracticeLivePage />}
            {view === 'speaking' && <SpeakingPracticeVoicePage />}
            {view === 'conversation' && <AiConversationSpeechPage />}
            {view === 'review' && <ReviewPage dueWords={dueWords} upcomingCards={upcomingCards} wordById={wordById} onRateWord={rateWord} />}
            {view === 'palace' && <MemoryPalaceModePage topics={studyTopics} vocabulary={studyVocabulary} />}
            {view === 'coach' && <AiCoachProactivePage stats={stats} setView={setView} />}
          </GuestGate>
        </main>
      </div>
      <AuthModal />
    </div>
  );
}

function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SettingsProvider>
  );
}

export default App;




