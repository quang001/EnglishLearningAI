import { AiConversationSession } from '../models/AiConversationSession.js';
import { generateConversationReply } from '../services/aiService.js';
import { getRequestUser } from '../services/requestUserService.js';

function fallbackConversationReply(text) {
  return {
    reply: 'Nice. I would say it a little more naturally, then ask a follow-up question. Could you give me one example?',
    feedbackVi: text.length > 40 ? 'Ã rÃµ rÃ ng. HÃ£y chÃº Ã½ dÃ¹ng cÃ¢u ngáº¯n hÆ¡n Ä‘á»ƒ nÃ³i mÆ°á»£t.' : 'HÃ£y má»Ÿ rá»™ng cÃ¢u thÃªm má»™t lÃ½ do hoáº·c vÃ­ dá»¥.',
    metrics: {
      pronunciation: 82,
      grammar: /want improve|need talk/i.test(text) ? 70 : 84,
      fluency: text.split(/\s+/).length > 8 ? 80 : 68
    }
  };
}

export async function getConversationSessions(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const sessions = await AiConversationSession.find({ user: actor._id }).sort({ updatedAt: -1 }).limit(20);
    res.json({ sessions });
  } catch (error) {
    next(error);
  }
}

export async function createConversationSession(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const { title = 'Self introduction practice', purpose = '', persona = {} } = req.body;
    const session = await AiConversationSession.create({
      user: actor._id,
      title,
      purpose,
      persona: {
        name: persona.name || 'Emma',
        role: persona.role || 'AI English tutor',
        avatar: persona.avatar || 'teacher',
        voiceId: persona.voiceId || 'emma'
      },
      messages: [
        {
          role: 'ai',
          text: purpose
            ? `Hi, I am ${persona.name || 'Emma'}. Let us practice: ${purpose}`
            : `Hi, I am ${persona.name || 'Emma'}. Let us practice natural English together.`
        }
      ],
      metrics: {
        pronunciation: 80,
        grammar: 78,
        fluency: 74
      }
    });

    res.status(201).json({ session });
  } catch (error) {
    next(error);
  }
}

export async function addConversationMessage(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const { text } = req.body;

    if (!text?.trim()) {
      const error = new Error('text is required');
      error.statusCode = 400;
      throw error;
    }

    const session = await AiConversationSession.findOne({ _id: req.params.sessionId, user: actor._id });
    if (!session) {
      const error = new Error('Conversation session not found');
      error.statusCode = 404;
      throw error;
    }

    session.messages.push({ role: 'user', text });
    const fallback = fallbackConversationReply(text);
    const ai = await generateConversationReply({
      personaName: session.persona.name,
      contextTitle: session.purpose ? `${session.title}: ${session.purpose}` : session.title,
      messages: session.messages,
      fallback
    });

    session.messages.push({
      role: 'ai',
      text: ai.reply || fallback.reply,
      feedbackVi: ai.feedbackVi || fallback.feedbackVi
    });
    session.metrics = {
      pronunciation: ai.metrics?.pronunciation ?? fallback.metrics.pronunciation,
      grammar: ai.metrics?.grammar ?? fallback.metrics.grammar,
      fluency: ai.metrics?.fluency ?? fallback.metrics.fluency
    };

    await session.save();
    res.json({ session });
  } catch (error) {
    next(error);
  }
}

export async function deleteConversationSession(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const deleted = await AiConversationSession.findOneAndDelete({ _id: req.params.sessionId, user: actor._id });

    if (!deleted) {
      const error = new Error('Conversation session not found');
      error.statusCode = 404;
      throw error;
    }

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

