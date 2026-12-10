import { readFileSync } from 'node:fs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDb } from '../config/db.js';
import { AiConversationSession } from '../models/AiConversationSession.js';
import { CommunityComment } from '../models/CommunityComment.js';
import { CommunityPost } from '../models/CommunityPost.js';
import { CommunityReaction } from '../models/CommunityReaction.js';
import { LeaderboardEntry } from '../models/LeaderboardEntry.js';
import { MemoryPalace } from '../models/MemoryPalace.js';
import { ReviewCard } from '../models/ReviewCard.js';
import { Permission } from '../models/Permission.js';
import { Role } from '../models/Role.js';
import { SpeakingScenario } from '../models/SpeakingScenario.js';
import { SpeakingSession } from '../models/SpeakingSession.js';
import { Topic } from '../models/Topic.js';
import { User } from '../models/User.js';
import { Vocabulary } from '../models/Vocabulary.js';
import { VocabularySet } from '../models/VocabularySet.js';
import { WritingPrompt } from '../models/WritingPrompt.js';
import { WritingSubmission } from '../models/WritingSubmission.js';
import {
  bedroomMemoryPalaceSeed,
  communitySeed,
  conversationSessionSeed,
  demoCustomSets,
  demoUsers,
  leaderboardSeed,
  reviewSeedConfig,
  speakingScenarioSeed,
  speakingSessionSeed,
  writingPromptSeed,
  writingSubmissionSeed
} from './demoSeedData.js';

const oxfordData = JSON.parse(
  readFileSync(new URL('../data/oxford-vietnamese-vocabulary.json', import.meta.url), 'utf8')
);

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

async function connectDbWithRetry(maxAttempts = 30) {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await connectDb();
      return;
    } catch (error) {
      const lastAttempt = attempt === maxAttempts;
      console.log(`MongoDB is not ready yet (${attempt}/${maxAttempts}): ${error.message}`);
      if (lastAttempt) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}

async function seedRolesAndPermissions() {
  const permissions = [
    { key: 'sets:create', name: 'Create vocabulary sets', group: 'sets' },
    { key: 'sets:create:own', name: 'Create own vocabulary sets', group: 'sets' },
    { key: 'sets:update:own', name: 'Update own vocabulary sets', group: 'sets' },
    { key: 'community:create', name: 'Create community content', group: 'community' },
    { key: 'study:read', name: 'Read study data', group: 'study' },
    { key: 'writing:manage', name: 'Manage writing prompts', group: 'writing' },
    { key: 'speaking:manage', name: 'Manage speaking scenarios', group: 'speaking' },
    { key: 'admin:manage', name: 'Manage platform administration', group: 'admin' }
  ];

  const roles = [
    {
      key: 'admin',
      name: 'Admin',
      description: 'Full platform administration access.',
      permissions: ['*'],
      system: true
    },
    {
      key: 'teacher',
      name: 'Teacher',
      description: 'Can manage learning content and support learners.',
      permissions: ['sets:create', 'sets:update:own', 'community:create', 'study:read', 'writing:manage', 'speaking:manage'],
      system: true
    },
    {
      key: 'student',
      name: 'Student',
      description: 'Can learn, review, create personal sets and join the community.',
      permissions: ['sets:create:own', 'community:create', 'study:read'],
      system: true
    }
  ];

  await Promise.all(
    permissions.map((permission) =>
      Permission.findOneAndUpdate({ key: permission.key }, permission, { upsert: true, new: true, setDefaultsOnInsert: true })
    )
  );

  await Promise.all(
    roles.map((role) => Role.findOneAndUpdate({ key: role.key }, role, { upsert: true, new: true, setDefaultsOnInsert: true }))
  );
}

async function seedUsers() {
  const userDocs = new Map();

  for (const user of demoUsers) {
    const passwordHash = await User.hashPassword(user.password);
    const userDoc = await User.findOneAndUpdate(
      { email: user.email },
      {
        name: user.name,
        username: user.username,
        email: user.email,
        passwordHash,
        role: user.role || 'student',
        avatarColor: user.avatarColor || 'emerald',
        bio: user.bio || '',
        level: user.level || 'A2',
        goal: user.goal || 'Remember vocabulary longer',
        coverUrl: user.coverUrl || '',
        preferences: user.preferences
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    userDocs.set(user.key, userDoc);
  }

  return userDocs;
}

async function seedTopicsAndSystemVocabulary() {
  const topicDocs = new Map();
  const setDocs = new Map();

  for (const topic of oxfordData.topics) {
    const topicDoc = await Topic.findOneAndUpdate(
      { slug: topic.id },
      {
        slug: topic.id,
        name: topic.name,
        nameVi: topic.nameVi,
        description: topic.description,
        icon: topic.icon,
        order: topic.order,
        source: oxfordData.source.type,
        level: 'beginner'
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    topicDocs.set(topic.id, topicDoc);

    const setDoc = await VocabularySet.findOneAndUpdate(
      { source: 'oxford-pdf', sourceRef: topic.id },
      {
        title: topic.nameVi,
        description: topic.description,
        topic: topicDoc._id,
        owner: null,
        visibility: 'system',
        source: 'oxford-pdf',
        sourceRef: topic.id,
        tags: ['oxford', 'topic', topic.name]
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    setDocs.set(topic.id, setDoc);
  }

  for (const entry of oxfordData.entries) {
    const topicDoc = topicDocs.get(entry.topicId);
    const setDoc = setDocs.get(entry.topicId);

    await Vocabulary.findOneAndUpdate(
      { sourceRef: entry.sourceRef },
      {
        topic: topicDoc?._id,
        set: setDoc?._id,
        owner: null,
        word: entry.word,
        ipa: entry.ipa,
        meaningVi: entry.meaningVi,
        example: entry.example,
        partOfSpeech: entry.partOfSpeech,
        image: entry.image,
        memoryHint: `Gan tu "${entry.word}" voi chu de "${topicDoc?.nameVi || 'tu vung'}".`,
        source: 'import',
        sourceRef: entry.sourceRef,
        visibility: 'system'
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  for (const [topicId, setDoc] of setDocs.entries()) {
    const wordCount = await Vocabulary.countDocuments({ set: setDoc._id });
    await VocabularySet.updateOne({ _id: setDoc._id }, { wordCount });
    const topic = topicDocs.get(topicId);
    console.log(`${topic.nameVi}: ${wordCount} words`);
  }

  return { topicDocs, setDocs };
}

async function seedCustomSets(userDocs) {
  const customWordDocs = [];
  const customSetDocs = new Map();

  for (const customSet of demoCustomSets) {
    const owner = userDocs.get(customSet.ownerKey);
    if (!owner) continue;

    const setDoc = await VocabularySet.findOneAndUpdate(
      { source: 'manual', sourceRef: customSet.key },
      {
        title: customSet.title,
        description: customSet.description,
        icon: customSet.icon || 'folder',
        owner: owner._id,
        topic: null,
        visibility: customSet.visibility,
        source: 'manual',
        sourceRef: customSet.key,
        tags: customSet.tags,
        wordCount: customSet.words.length
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    customSetDocs.set(customSet.key, setDoc);

    for (const word of customSet.words) {
      const vocabularyDoc = await Vocabulary.findOneAndUpdate(
        { sourceRef: `seed:${customSet.key}:${word.id}` },
        {
          set: setDoc._id,
          owner: owner._id,
          topic: null,
          word: word.word,
          ipa: word.ipa,
          meaningVi: word.meaningVi,
          example: word.example,
          partOfSpeech: word.partOfSpeech,
          image: word.image,
          memoryHint: `Gan tu "${word.word}" vao bo tu "${customSet.title}".`,
          source: 'user',
          sourceRef: `seed:${customSet.key}:${word.id}`,
          visibility: customSet.visibility
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      customWordDocs.push(vocabularyDoc);
    }
  }

  return { customWordDocs, customSetDocs };
}

async function seedReviewCards(userDocs, customWordDocs) {
  const systemWords = await Vocabulary.find({ visibility: 'system' })
    .sort({ createdAt: 1 })
    .limit(reviewSeedConfig.systemWordLimit);
  const now = new Date();
  const profiles = reviewSeedConfig.profiles?.length
    ? reviewSeedConfig.profiles
    : [{ userKey: 'demo', limit: reviewSeedConfig.systemWordLimit, offset: 0, dueEvery: 3, favoriteEvery: reviewSeedConfig.favoriteEvery }];

  for (const profile of profiles) {
    const user = userDocs.get(profile.userKey);
    if (!user) continue;

    const start = Math.min(Number(profile.start || 0), Math.max(systemWords.length - 1, 0));
    const limit = Math.max(1, Number(profile.limit || reviewSeedConfig.systemWordLimit));
    const profileWords = systemWords.slice(start, start + limit);
    const reviewWords = profile.includeCustomWords ? [...profileWords, ...customWordDocs] : profileWords;
    const offset = Number(profile.offset || 0);
    const dueEvery = Math.max(2, Number(profile.dueEvery || 3));
    const favoriteEvery = Math.max(2, Number(profile.favoriteEvery || reviewSeedConfig.favoriteEvery || 7));

    for (const [index, vocabularyDoc] of reviewWords.entries()) {
      const rating = reviewSeedConfig.ratings[(index + offset) % reviewSeedConfig.ratings.length];
      const interval = rating === 'easy' ? 12 : rating === 'normal' ? 5 : rating === 'hard' ? 2 : 1;
      const dueOffset = index % dueEvery === 0 ? -1 : interval;
      const easeFactor = rating === 'easy' ? 2.8 : rating === 'forgot' ? 1.6 : 2.3;

      await ReviewCard.findOneAndUpdate(
        { user: user._id, vocabulary: vocabularyDoc._id },
        {
          user: user._id,
          vocabulary: vocabularyDoc._id,
          easeFactor,
          interval,
          repetitions: rating === 'forgot' ? 0 : (index % 5) + 1,
          dueAt: addDays(now, dueOffset),
          lastRating: rating,
          favorite: index % favoriteEvery === 0,
          history: [
            {
              rating,
              reviewedAt: addDays(now, -interval),
              interval,
              easeFactor
            }
          ]
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
  }
}

async function seedMemoryPalace(userDocs, topicDocs) {
  const owner = userDocs.get(bedroomMemoryPalaceSeed.ownerKey);
  const topic = topicDocs.get(bedroomMemoryPalaceSeed.topicSlug);
  if (!owner || !topic) return;

  const topicVocabulary = await Vocabulary.find({ topic: topic._id }).limit(12);
  const labels = bedroomMemoryPalaceSeed.detectedObjects.map((object, index) => {
    const matchedWord = topicVocabulary.find((item) => item.word.toLowerCase() === object.name.toLowerCase()) || topicVocabulary[index];
    return {
      word: matchedWord?.word || object.name,
      meaningVi: matchedWord?.meaningVi || '',
      x: object.box.x + object.box.width / 2,
      y: object.box.y + object.box.height / 2,
      z: object.position3d.z,
      icon: matchedWord?.image || '📍'
    };
  });

  const sceneObjects = bedroomMemoryPalaceSeed.detectedObjects.map((object, index) => {
    const matchedWord = topicVocabulary.find((item) => item.word.toLowerCase() === object.name.toLowerCase()) || topicVocabulary[index];
    return {
      id: `${object.name.toLowerCase()}-${index}`,
      name: object.name,
      word: matchedWord?.word || object.name,
      meaningVi: matchedWord?.meaningVi || '',
      icon: matchedWord?.image || '📍',
      position: object.position3d,
      scale: index === 0 ? { x: 2.2, y: 0.45, z: 1.35 } : { x: 0.8, y: 0.8, z: 0.8 },
      color: ['#60a5fa', '#facc15', '#c4b5fd', '#fb7185'][index] || '#10b981'
    };
  });

  await MemoryPalace.findOneAndUpdate(
    { user: owner._id, topic: topic._id, imageUrl: bedroomMemoryPalaceSeed.imageUrls[0] },
    {
      user: owner._id,
      topic: topic._id,
      imageUrl: bedroomMemoryPalaceSeed.imageUrls[0],
      imageUrls: bedroomMemoryPalaceSeed.imageUrls,
      detectedObjects: bedroomMemoryPalaceSeed.detectedObjects,
      labels,
      scene3d: {
        room: { width: 8, height: 3.2, depth: 7 },
        imageCount: bedroomMemoryPalaceSeed.imageUrls.length,
        reconstructionMode: 'fallback-estimated',
        objects: sceneObjects
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function seedCommunity(userDocs, customSetDocs) {
  for (const postSeed of communitySeed.posts) {
    const author = userDocs.get(postSeed.authorKey);
    if (!author) continue;

    const linkedSet = postSeed.linkedSetKey ? customSetDocs.get(postSeed.linkedSetKey) : null;
    const postDoc = await CommunityPost.findOneAndUpdate(
      { seedKey: postSeed.key },
      {
        author: author._id,
        seedKey: postSeed.key,
        title: postSeed.title,
        content: postSeed.content,
        type: postSeed.type,
        linkedSet: linkedSet?._id || null,
        tags: postSeed.tags,
        pinned: Boolean(postSeed.pinned),
        visibility: 'public',
        status: 'active',
        likeCount: postSeed.reactions.length,
        commentCount: postSeed.comments.length,
        viewCount: 240 + postSeed.reactions.length * 37
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    for (const [index, commentSeed] of postSeed.comments.entries()) {
      const commentAuthor = userDocs.get(commentSeed.authorKey);
      if (!commentAuthor) continue;

      await CommunityComment.findOneAndUpdate(
        { seedKey: `${postSeed.key}:comment:${index}` },
        {
          post: postDoc._id,
          author: commentAuthor._id,
          seedKey: `${postSeed.key}:comment:${index}`,
          content: commentSeed.content,
          status: 'active',
          likeCount: Math.max(0, postSeed.reactions.length - index)
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    for (const reactionUserKey of postSeed.reactions) {
      const reactionUser = userDocs.get(reactionUserKey);
      if (!reactionUser) continue;

      await CommunityReaction.findOneAndUpdate(
        {
          user: reactionUser._id,
          targetType: 'post',
          target: postDoc._id
        },
        {
          user: reactionUser._id,
          targetType: 'post',
          target: postDoc._id,
          reaction: 'like'
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
  }
}

async function seedLeaderboard(userDocs) {
  for (const entry of leaderboardSeed) {
    const user = userDocs.get(entry.userKey);
    if (!user) continue;

    await LeaderboardEntry.findOneAndUpdate(
      {
        user: user._id,
        period: entry.period,
        periodKey: entry.periodKey
      },
      {
        user: user._id,
        period: entry.period,
        periodKey: entry.periodKey,
        rank: entry.rank,
        xp: entry.xp,
        streakDays: entry.streakDays,
        learnedWords: entry.learnedWords,
        reviewedWords: entry.reviewedWords,
        speakingMinutes: entry.speakingMinutes,
        writingSubmissions: entry.writingSubmissions,
        lastCalculatedAt: new Date()
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
}

async function seedWriting(userDocs) {
  const promptDocs = new Map();

  for (const promptSeed of writingPromptSeed) {
    const promptDoc = await WritingPrompt.findOneAndUpdate(
      { seedKey: promptSeed.key },
      {
        seedKey: promptSeed.key,
        title: promptSeed.title,
        description: promptSeed.description,
        type: promptSeed.type,
        level: promptSeed.level,
        targetWords: promptSeed.targetWords,
        tags: promptSeed.tags,
        sampleAnswer: promptSeed.sampleAnswer,
        active: true
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    promptDocs.set(promptSeed.key, promptDoc);
  }

  for (const submissionSeed of writingSubmissionSeed) {
    const user = userDocs.get(submissionSeed.userKey);
    const promptDoc = promptDocs.get(submissionSeed.promptKey);
    if (!user || !promptDoc) continue;

    await WritingSubmission.findOneAndUpdate(
      { seedKey: `${submissionSeed.userKey}:${submissionSeed.promptKey}` },
      {
        user: user._id,
        prompt: promptDoc._id,
        seedKey: `${submissionSeed.userKey}:${submissionSeed.promptKey}`,
        text: submissionSeed.text,
        wordCount: countWords(submissionSeed.text),
        score: submissionSeed.score,
        band: submissionSeed.band,
        status: 'reviewed',
        feedback: submissionSeed.feedback
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
}

async function seedSpeaking(userDocs, topicDocs) {
  const scenarioDocs = new Map();

  for (const scenarioSeed of speakingScenarioSeed) {
    const topic = topicDocs.get(scenarioSeed.topicSlug);
    const scenarioDoc = await SpeakingScenario.findOneAndUpdate(
      { seedKey: scenarioSeed.key },
      {
        seedKey: scenarioSeed.key,
        title: scenarioSeed.title,
        description: scenarioSeed.description,
        topic: topic?._id || null,
        level: scenarioSeed.level,
        situation: scenarioSeed.situation,
        goals: scenarioSeed.goals,
        suggestedVocabulary: scenarioSeed.suggestedVocabulary,
        tutor: scenarioSeed.tutor,
        active: true
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    scenarioDocs.set(scenarioSeed.key, scenarioDoc);
  }

  for (const sessionSeed of speakingSessionSeed) {
    const user = userDocs.get(sessionSeed.userKey);
    const scenarioDoc = scenarioDocs.get(sessionSeed.scenarioKey);
    if (!user || !scenarioDoc) continue;
    const tutorSnapshot =
      typeof scenarioDoc.tutor?.toObject === 'function' ? scenarioDoc.tutor.toObject() : scenarioDoc.tutor;

    await SpeakingSession.findOneAndUpdate(
      { seedKey: `${sessionSeed.userKey}:${sessionSeed.scenarioKey}` },
      {
        user: user._id,
        scenario: scenarioDoc._id,
        seedKey: `${sessionSeed.userKey}:${sessionSeed.scenarioKey}`,
        tutorSnapshot,
        status: sessionSeed.status,
        messages: sessionSeed.messages,
        metrics: sessionSeed.metrics,
        startedAt: addDays(new Date(), -1)
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
}

async function seedConversations(userDocs) {
  for (const sessionSeed of conversationSessionSeed) {
    const user = userDocs.get(sessionSeed.userKey);
    if (!user) continue;

    await AiConversationSession.findOneAndUpdate(
      { seedKey: `${sessionSeed.userKey}:${sessionSeed.title}` },
      {
        user: user._id,
        seedKey: `${sessionSeed.userKey}:${sessionSeed.title}`,
        title: sessionSeed.title,
        persona: sessionSeed.persona,
        status: 'active',
        messages: sessionSeed.messages,
        metrics: sessionSeed.metrics
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
}

async function seed() {
  await connectDbWithRetry();
  await seedRolesAndPermissions();
  const userDocs = await seedUsers();
  const { topicDocs } = await seedTopicsAndSystemVocabulary();
  const { customWordDocs, customSetDocs } = await seedCustomSets(userDocs);
  await seedReviewCards(userDocs, customWordDocs);
  await seedMemoryPalace(userDocs, topicDocs);
  await seedCommunity(userDocs, customSetDocs);
  await seedLeaderboard(userDocs);
  await seedWriting(userDocs);
  await seedSpeaking(userDocs, topicDocs);
  await seedConversations(userDocs);

  const counts = await Promise.all([
    User.countDocuments(),
    Role.countDocuments(),
    Permission.countDocuments(),
    Topic.countDocuments(),
    VocabularySet.countDocuments(),
    Vocabulary.countDocuments(),
    ReviewCard.countDocuments(),
    MemoryPalace.countDocuments(),
    CommunityPost.countDocuments(),
    CommunityComment.countDocuments(),
    CommunityReaction.countDocuments(),
    LeaderboardEntry.countDocuments(),
    WritingPrompt.countDocuments(),
    WritingSubmission.countDocuments(),
    SpeakingScenario.countDocuments(),
    SpeakingSession.countDocuments(),
    AiConversationSession.countDocuments()
  ]);

  console.log('Seed completed.');
  console.table({
    users: counts[0],
    roles: counts[1],
    permissions: counts[2],
    topics: counts[3],
    vocabularySets: counts[4],
    vocabularies: counts[5],
    reviewCards: counts[6],
    memoryPalaces: counts[7],
    communityPosts: counts[8],
    communityComments: counts[9],
    communityReactions: counts[10],
    leaderboardEntries: counts[11],
    writingPrompts: counts[12],
    writingSubmissions: counts[13],
    speakingScenarios: counts[14],
    speakingSessions: counts[15],
    aiConversationSessions: counts[16]
  });
  console.log('Demo accounts:');
  console.log('- admin@vocabai.local / 123456');
  console.log('- demo@example.com / 123456');
  console.log('- minhanh@vocabai.local / 123456');
  console.log('- linhcoach@vocabai.local / 123456');
  console.log('- anhkhoa@vocabai.local / 123456');
  console.log('- maichi@vocabai.local / 123456');
  console.log('- thanhvy@vocabai.local / 123456');
  console.log('- quanghuy@vocabai.local / 123456');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});


