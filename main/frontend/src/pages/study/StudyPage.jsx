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
        <h2 className="mt-1 text-3xl font-bold text-zinc-950">Học từ vựng theo chủ đề</h2>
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
              {words.length} từ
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
