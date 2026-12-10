import { Router } from 'express';
import { createExamples, createFlashcards, createQuiz, explainWord, getStudyPlan } from '../controllers/aiController.js';
import { requireAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { examplesSchema, explainWordSchema, generateFlashcardsSchema, generateQuizSchema } from '../validators/aiValidators.js';

const router = Router();

router.use(requireAuth);
router.get('/study-plan', aiLimiter, getStudyPlan);
router.post('/explain-word', aiLimiter, validate(explainWordSchema), explainWord);
router.post('/examples', aiLimiter, validate(examplesSchema), createExamples);
router.post('/flashcards', aiLimiter, validate(generateFlashcardsSchema), createFlashcards);
router.post('/quiz', aiLimiter, validate(generateQuizSchema), createQuiz);

export default router;
