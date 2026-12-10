import { SpeakingScenario } from '../models/SpeakingScenario.js';
import { SpeakingSession } from '../models/SpeakingSession.js';
import { Topic } from '../models/Topic.js';
import { generateConversationReply } from '../services/aiService.js';
import { getRequestUser } from '../services/requestUserService.js';

function fallbackSpeakingReply(text, scenario) {
  const trimmed = text.trim();
  return {
    reply: `Good answer. A smoother version could be: "${trimmed}". Can you add one more detail about ${scenario.title.toLowerCase()}?`,
    feedbackVi: 'Câu trả lời ổn. Hãy thêm một chi tiết cụ thể để nói tự nhiên và dài hơn.',
    metrics: {
      pronunciation: 78,
      grammar: /want improve|need talk/i.test(trimmed) ? 68 : 82,
      fluency: trimmed.split(/\s+/).length >= 8 ? 80 : 70
    }
  };
}

export async function getSpeakingScenarios(req, res, next) {
  try {
    const scenarios = await SpeakingScenario.find({ active: true })
      .populate('topic', 'name nameVi icon slug')
      .sort({ level: 1, createdAt: -1 });

    res.json({ scenarios });
  } catch (error) {
    next(error);
  }
}

export async function createSpeakingScenario(req, res, next) {
  try {
    const {
      title,
      description,
      situation = '',
      topicId = null,
      level = 'beginner',
      goals = [],
      suggestedVocabulary = [],
      tutor = {}
    } = req.body;

    if (!title?.trim() || !description?.trim()) {
      const error = new Error('title and description are required');
      error.statusCode = 400;
      throw error;
    }

    let topic = null;
    if (topicId) {
      topic = await Topic.findById(topicId);
      if (!topic) {
        const error = new Error('Topic not found');
        error.statusCode = 404;
        throw error;
      }
    }

    const scenario = await SpeakingScenario.create({
      title: title.trim(),
      description: description.trim(),
      situation: situation.trim(),
      topic: topic?._id || null,
      level,
      goals: Array.isArray(goals) ? goals : [],
      suggestedVocabulary: Array.isArray(suggestedVocabulary) ? suggestedVocabulary : [],
      tutor,
      active: true
    });

    await scenario.populate('topic', 'name nameVi icon slug');
    res.status(201).json({ scenario });
  } catch (error) {
    next(error);
  }
}

export async function getSpeakingSessions(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const sessions = await SpeakingSession.find({ user: actor._id })
      .populate('scenario', 'title level situation')
      .sort({ updatedAt: -1 })
      .limit(20);

    res.json({ sessions });
  } catch (error) {
    next(error);
  }
}

export async function createSpeakingSession(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const { scenarioId, tutor } = req.body;
    const scenario = await SpeakingScenario.findById(scenarioId);

    if (!scenario) {
      const error = new Error('Speaking scenario not found');
      error.statusCode = 404;
      throw error;
    }

    const baseTutor = typeof scenario.tutor?.toObject === 'function' ? scenario.tutor.toObject() : scenario.tutor || {};
    const tutorSnapshot = {
      ...baseTutor,
      ...tutor
    };

    const session = await SpeakingSession.create({
      user: actor._id,
      scenario: scenario._id,
      tutorSnapshot,
      messages: [
        {
          role: 'ai',
          text: `Hi, I am ${tutorSnapshot.name || scenario.tutor.name}. Let us practice: ${scenario.title}.`
        }
      ],
      metrics: {
        pronunciation: 76,
        grammar: 74,
        fluency: 70,
        confidence: 72,
        durationSec: 0
      }
    });

    await session.populate('scenario', 'title level situation goals suggestedVocabulary');
    res.status(201).json({ session });
  } catch (error) {
    next(error);
  }
}

export async function addSpeakingMessage(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const { text } = req.body;

    if (!text?.trim()) {
      const error = new Error('text is required');
      error.statusCode = 400;
      throw error;
    }

    const session = await SpeakingSession.findOne({ _id: req.params.sessionId, user: actor._id }).populate('scenario');
    if (!session) {
      const error = new Error('Speaking session not found');
      error.statusCode = 404;
      throw error;
    }

    session.messages.push({ role: 'user', text });

    const fallback = fallbackSpeakingReply(text, session.scenario);
    const ai = await generateConversationReply({
      personaName: session.tutorSnapshot.name || 'Emma',
      contextTitle: session.scenario.title,
      messages: session.messages,
      fallback
    });

    session.messages.push({
      role: 'ai',
      text: ai.reply || fallback.reply,
      feedbackVi: ai.feedbackVi || fallback.feedbackVi
    });

    session.metrics = {
      ...session.metrics,
      pronunciation: ai.metrics?.pronunciation ?? fallback.metrics.pronunciation,
      grammar: ai.metrics?.grammar ?? fallback.metrics.grammar,
      fluency: ai.metrics?.fluency ?? fallback.metrics.fluency,
      confidence: Math.round(((ai.metrics?.fluency ?? fallback.metrics.fluency) + 72) / 2),
      durationSec: session.metrics.durationSec + 45
    };

    await session.save();
    res.json({ session });
  } catch (error) {
    next(error);
  }
}

export async function deleteSpeakingSession(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const deleted = await SpeakingSession.findOneAndDelete({ _id: req.params.sessionId, user: actor._id });

    if (!deleted) {
      const error = new Error('Speaking session not found');
      error.statusCode = 404;
      throw error;
    }

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}
