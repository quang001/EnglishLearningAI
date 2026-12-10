import { z } from 'zod';

const wordInput = z.object({
  word: z.string().trim().min(1).max(120),
  meaningVi: z.string().trim().max(240).optional(),
  level: z.string().trim().max(16).optional(),
  context: z.string().trim().max(1000).optional(),
  count: z.coerce.number().int().min(1).max(10).optional()
});

const vocabularyItem = z.object({
  word: z.string().trim().min(1).max(120),
  meaningVi: z.string().trim().max(240).optional(),
  ipa: z.string().trim().max(120).optional(),
  partOfSpeech: z.string().trim().max(80).optional(),
  example: z.string().trim().max(500).optional(),
  memoryHint: z.string().trim().max(500).optional()
});

const generatorInput = z.object({
  topic: z.string().trim().max(160).optional(),
  level: z.string().trim().max(16).optional(),
  count: z.coerce.number().int().min(1).max(20).optional(),
  words: z.array(vocabularyItem).max(50).optional()
});

export const explainWordSchema = z.object({
  body: wordInput,
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const examplesSchema = z.object({
  body: wordInput,
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const generateFlashcardsSchema = z.object({
  body: generatorInput,
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const generateQuizSchema = z.object({
  body: generatorInput,
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});
