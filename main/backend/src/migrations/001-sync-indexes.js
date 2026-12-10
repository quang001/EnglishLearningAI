import { AiConversationSession } from '../models/AiConversationSession.js';
import { AuditLog } from '../models/AuditLog.js';
import { CommunityComment } from '../models/CommunityComment.js';
import { CommunityPost } from '../models/CommunityPost.js';
import { CommunityReaction } from '../models/CommunityReaction.js';
import { File } from '../models/File.js';
import { LeaderboardEntry } from '../models/LeaderboardEntry.js';
import { MemoryPalace } from '../models/MemoryPalace.js';
import { Notification } from '../models/Notification.js';
import { Permission } from '../models/Permission.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { ReviewCard } from '../models/ReviewCard.js';
import { Role } from '../models/Role.js';
import { Session } from '../models/Session.js';
import { SpeakingScenario } from '../models/SpeakingScenario.js';
import { SpeakingSession } from '../models/SpeakingSession.js';
import { Topic } from '../models/Topic.js';
import { User } from '../models/User.js';
import { Vocabulary } from '../models/Vocabulary.js';
import { VocabularySet } from '../models/VocabularySet.js';
import { WritingPrompt } from '../models/WritingPrompt.js';
import { WritingSubmission } from '../models/WritingSubmission.js';

const models = [
  AiConversationSession,
  AuditLog,
  CommunityComment,
  CommunityPost,
  CommunityReaction,
  File,
  LeaderboardEntry,
  MemoryPalace,
  Notification,
  Permission,
  RefreshToken,
  ReviewCard,
  Role,
  Session,
  SpeakingScenario,
  SpeakingSession,
  Topic,
  User,
  Vocabulary,
  VocabularySet,
  WritingPrompt,
  WritingSubmission
];

export async function up() {
  for (const model of models) {
    await model.syncIndexes();
  }
}
