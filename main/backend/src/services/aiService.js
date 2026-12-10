import OpenAI from 'openai';
import { env } from '../config/env.js';

function fallbackPlan(metrics) {
  const weakTopic = metrics.weakTopics?.[0]?.nameVi || metrics.weakTopics?.[0]?.name || 'Business';

  return {
    summary: `Bạn đã học ${metrics.learnedWords} từ, độ chính xác hiện tại khoảng ${metrics.accuracy}%.`,
    today: {
      newWords: metrics.dueToday > 30 ? 5 : 10,
      reviewWords: Math.max(10, Math.min(metrics.dueToday || 20, 30)),
      focusTopic: weakTopic
    },
    recommendations: [
      `Ôn lại nhóm từ thuộc chủ đề ${weakTopic} trước khi học từ mới.`,
      'Dùng flashcard theo Active Recall: tự đoán đáp án trước khi lật thẻ.',
      'Với từ bị quên, hãy gắn nó vào Memory Palace hoặc một bối cảnh hội thoại thật.'
    ]
  };
}

function fallbackWordExplanation({ word, meaningVi = '', level = 'A2' }) {
  return {
    word,
    level,
    meaningVi: meaningVi || `Nghĩa tiếng Việt của "${word}" cần được bổ sung.`,
    explanationVi: `"${word}" là một từ nên học bằng ngữ cảnh, ví dụ và lặp lại chủ động.`,
    examples: [
      {
        english: `I want to use "${word}" in a real conversation.`,
        vietnamese: `Tôi muốn dùng "${word}" trong một cuộc trò chuyện thực tế.`
      }
    ],
    memoryHintVi: `Gắn "${word}" với một tình huống quen thuộc trong công việc hoặc đời sống.`
  };
}

function fallbackExamples({ word, meaningVi = '', count = 3 }) {
  return {
    word,
    examples: Array.from({ length: Math.max(1, Math.min(Number(count) || 3, 5)) }, (_, index) => ({
      english: `${index + 1}. I practice the word "${word}" with a simple sentence.`,
      vietnamese: meaningVi ? `Tôi luyện từ "${word}" nghĩa là "${meaningVi}" bằng một câu đơn giản.` : `Tôi luyện từ "${word}" bằng một câu đơn giản.`
    }))
  };
}

function fallbackFlashcards({ words = [] }) {
  return {
    flashcards: words.slice(0, 10).map((item) => ({
      word: item.word || String(item),
      meaningVi: item.meaningVi || '',
      example: item.example || `I can use "${item.word || item}" in a sentence.`,
      ipa: item.ipa || '',
      partOfSpeech: item.partOfSpeech || '',
      memoryHint: item.memoryHint || `Connect "${item.word || item}" with a real situation.`
    }))
  };
}

function fallbackQuiz({ words = [] }) {
  return {
    questions: words.slice(0, 10).map((item, index) => ({
      id: `q-${index + 1}`,
      type: 'multiple-choice',
      question: `What does "${item.word || item}" mean?`,
      options: [item.meaningVi || 'Correct meaning', 'Incorrect option A', 'Incorrect option B', 'Incorrect option C'],
      answer: item.meaningVi || 'Correct meaning',
      explanationVi: `Hãy ghi nhớ "${item.word || item}" qua ví dụ và lặp lại chủ động.`
    }))
  };
}

function extractJson(text) {
  const match = text?.match(/\{[\s\S]*\}/);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

function createGroqClient() {
  return new OpenAI({
    apiKey: env.groqApiKey,
    baseURL: env.groqBaseUrl
  });
}

async function requestGroqJson(prompt, fallbackValue) {
  if (!env.groqApiKey) {
    return fallbackValue;
  }

  try {
    const groq = createGroqClient();
    const completion = await groq.chat.completions.create({
      model: env.groqModel,
      messages: [
        {
          role: 'system',
          content: 'Return valid JSON only. Be concise, practical, and suitable for Vietnamese English learners.'
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.4,
      response_format: { type: 'json_object' }
    });

    const content = completion.choices?.[0]?.message?.content || '';
    return extractJson(content) || fallbackValue;
  } catch (error) {
    console.warn(`Groq AI fallback: ${error.message}`);
    return fallbackValue;
  }
}

export async function generatePersonalizedPlan(metrics) {
  const prompt = `
You are an English vocabulary learning coach for Vietnamese learners.
Return JSON only with this exact shape:
{
  "summary": "short Vietnamese summary",
  "today": { "newWords": number, "reviewWords": number, "focusTopic": "topic name" },
  "recommendations": ["Vietnamese recommendation"]
}

Learner metrics:
${JSON.stringify(metrics, null, 2)}
`;

  return requestGroqJson(prompt, fallbackPlan(metrics));
}

export async function explainVocabularyWord(input) {
  const fallback = fallbackWordExplanation(input);
  const prompt = `
Explain this English vocabulary item for a Vietnamese learner.
Return JSON only:
{
  "word": "word",
  "level": "A1|A2|B1|B2|C1|C2",
  "meaningVi": "Vietnamese meaning",
  "explanationVi": "short Vietnamese explanation",
  "examples": [{ "english": "sentence", "vietnamese": "translation" }],
  "memoryHintVi": "memory hint in Vietnamese"
}

Input:
${JSON.stringify(input, null, 2)}
`;

  return requestGroqJson(prompt, fallback);
}

export async function generateVocabularyExamples(input) {
  const fallback = fallbackExamples(input);
  const prompt = `
Create practical examples for this English word for Vietnamese learners.
Return JSON only:
{
  "word": "word",
  "examples": [{ "english": "sentence", "vietnamese": "translation" }]
}

Input:
${JSON.stringify(input, null, 2)}
`;

  return requestGroqJson(prompt, fallback);
}

export async function generateFlashcards(input) {
  const fallback = fallbackFlashcards(input);
  const prompt = `
Generate flashcards for Vietnamese English learners.
Return JSON only:
{
  "flashcards": [
    {
      "word": "English word",
      "meaningVi": "Vietnamese meaning",
      "example": "English example",
      "ipa": "IPA if known",
      "partOfSpeech": "noun|verb|adjective|...",
      "memoryHint": "Vietnamese memory hint"
    }
  ]
}

Input:
${JSON.stringify(input, null, 2)}
`;

  return requestGroqJson(prompt, fallback);
}

export async function generateQuiz(input) {
  const fallback = fallbackQuiz(input);
  const prompt = `
Generate vocabulary quiz questions for Vietnamese English learners.
Return JSON only:
{
  "questions": [
    {
      "id": "stable id",
      "type": "multiple-choice",
      "question": "question",
      "options": ["option"],
      "answer": "correct option",
      "explanationVi": "Vietnamese explanation"
    }
  ]
}

Input:
${JSON.stringify(input, null, 2)}
`;

  return requestGroqJson(prompt, fallback);
}

export async function generateWritingFeedback({ promptTitle, promptDescription, text, fallback }) {
  const prompt = `
You are an English writing coach for Vietnamese learners.
Return JSON only with this shape:
{
  "score": number,
  "band": "A1|A2|B1|B2|C1",
  "feedback": {
    "summaryVi": "short Vietnamese summary",
    "grammarVi": "Vietnamese grammar note",
    "vocabularyVi": "Vietnamese vocabulary note",
    "nextSteps": ["Vietnamese action"],
    "corrections": [
      { "original": "wrong phrase", "suggestion": "better phrase", "reasonVi": "Vietnamese reason" }
    ]
  }
}

Prompt: ${promptTitle}
Task: ${promptDescription}
Learner text:
${text}
`;

  return requestGroqJson(prompt, fallback);
}

export async function generateConversationReply({ personaName, contextTitle, messages, fallback }) {
  const prompt = `
You are ${personaName}, an AI English speaking partner for Vietnamese learners.
Return JSON only:
{
  "reply": "natural English reply",
  "feedbackVi": "short Vietnamese correction or encouragement",
  "metrics": { "pronunciation": number, "grammar": number, "fluency": number }
}

Context: ${contextTitle}
Messages:
${JSON.stringify(messages.slice(-8), null, 2)}
`;

  return requestGroqJson(prompt, fallback);
}
