import { WritingPrompt } from '../models/WritingPrompt.js';
import { WritingSubmission } from '../models/WritingSubmission.js';
import { generateWritingFeedback } from '../services/aiService.js';
import { getRequestUser } from '../services/requestUserService.js';

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function createFallbackFeedback(text) {
  const wordCount = countWords(text);
  const score = Math.max(45, Math.min(92, 56 + Math.round(wordCount * 1.8)));
  const corrections = [];

  if (/want improve/i.test(text)) {
    corrections.push({
      original: 'want improve',
      suggestion: 'want to improve',
      reasonVi: 'Sau want cần dùng động từ nguyên mẫu có to.'
    });
  }

  if (/need talk/i.test(text)) {
    corrections.push({
      original: 'need talk',
      suggestion: 'need to talk',
      reasonVi: 'Sau need cần dùng to + verb.'
    });
  }

  if (/customer\b/i.test(text) && !/customers\b/i.test(text)) {
    corrections.push({
      original: 'customer',
      suggestion: 'customers',
      reasonVi: 'Khi nói chung về nhiều khách hàng nên dùng danh từ số nhiều.'
    });
  }

  return {
    score,
    band: score >= 85 ? 'B2' : score >= 72 ? 'B1' : score >= 60 ? 'A2' : 'A1',
    feedback: {
      summaryVi: 'Bài viết truyền đạt được ý chính, nhưng cần sửa cấu trúc câu và collocation để tự nhiên hơn.',
      grammarVi: 'Tập trung vào cấu trúc to + verb sau want/need và kiểm tra số ít/số nhiều.',
      vocabularyVi: 'Có thể dùng communicate with customers thay cho talk with customer trong ngữ cảnh công việc.',
      nextSteps: [
        'Viết lại bài sau khi sửa các cụm được gợi ý.',
        'Thêm một câu ví dụ cụ thể về tình huống công việc.',
        'Đọc to bài viết để kiểm tra độ tự nhiên.'
      ],
      corrections
    }
  };
}

export async function getWritingPrompts(req, res, next) {
  try {
    const prompts = await WritingPrompt.find({ active: true }).sort({ level: 1, createdAt: -1 });
    res.json({ prompts });
  } catch (error) {
    next(error);
  }
}

export async function createWritingPrompt(req, res, next) {
  try {
    const {
      title,
      description,
      type = 'daily-journal',
      level = 'beginner',
      targetWords = 80,
      tags = [],
      sampleAnswer = ''
    } = req.body;

    if (!title?.trim() || !description?.trim()) {
      const error = new Error('title and description are required');
      error.statusCode = 400;
      throw error;
    }

    const prompt = await WritingPrompt.create({
      title: title.trim(),
      description: description.trim(),
      type,
      level,
      targetWords: Number(targetWords) || 80,
      tags: Array.isArray(tags) ? tags : [],
      sampleAnswer,
      active: true
    });

    res.status(201).json({ prompt });
  } catch (error) {
    next(error);
  }
}

export async function getWritingSubmissions(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const submissions = await WritingSubmission.find({ user: actor._id })
      .populate('prompt', 'title type level')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ submissions });
  } catch (error) {
    next(error);
  }
}

export async function createWritingSubmission(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const { promptId, text } = req.body;

    if (!promptId || !text?.trim()) {
      const error = new Error('promptId and text are required');
      error.statusCode = 400;
      throw error;
    }

    const prompt = await WritingPrompt.findById(promptId);
    if (!prompt) {
      const error = new Error('Writing prompt not found');
      error.statusCode = 404;
      throw error;
    }

    const fallback = createFallbackFeedback(text);
    const aiFeedback = await generateWritingFeedback({
      promptTitle: prompt.title,
      promptDescription: prompt.description,
      text,
      fallback
    });

    const submission = await WritingSubmission.create({
      user: actor._id,
      prompt: prompt._id,
      text,
      wordCount: countWords(text),
      score: aiFeedback.score ?? fallback.score,
      band: aiFeedback.band || fallback.band,
      feedback: aiFeedback.feedback || fallback.feedback
    });

    await submission.populate('prompt', 'title type level');
    res.status(201).json({ submission });
  } catch (error) {
    next(error);
  }
}

export async function deleteWritingSubmission(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const deleted = await WritingSubmission.findOneAndDelete({ _id: req.params.submissionId, user: actor._id });

    if (!deleted) {
      const error = new Error('Writing submission not found');
      error.statusCode = 404;
      throw error;
    }

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}
