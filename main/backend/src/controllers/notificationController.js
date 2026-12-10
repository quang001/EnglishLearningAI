import { Notification } from '../models/Notification.js';
import { ReviewCard } from '../models/ReviewCard.js';

function notification(id, type, title, body, action, createdAt = new Date().toISOString()) {
  return {
    id,
    type,
    title,
    body,
    action,
    read: false,
    createdAt
  };
}

function serializeNotification(item) {
  return {
    id: item._id,
    type: item.type,
    title: item.title,
    body: item.body,
    action: item.action,
    read: item.read,
    createdAt: item.createdAt
  };
}

export async function getNotifications(req, res, next) {
  try {
    const dueCards = await ReviewCard.find({
      user: req.user._id,
      dueAt: { $lte: new Date() }
    })
      .populate({
        path: 'vocabulary',
        populate: { path: 'topic', select: 'name nameVi icon' }
      })
      .limit(100);

    const weakMap = new Map();
    dueCards
      .filter((card) => ['forgot', 'hard'].includes(card.lastRating))
      .forEach((card) => {
        const topic = card.vocabulary?.topic;
        if (!topic) return;
        const key = topic._id.toString();
        weakMap.set(key, {
          id: key,
          name: topic.name,
          nameVi: topic.nameVi,
          count: (weakMap.get(key)?.count || 0) + 1
        });
      });

    const persistedItems = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(40);

    const items = persistedItems.map(serializeNotification);
    if (dueCards.length) {
      items.push(
        notification(
          'review-due',
          'review',
          'Review due',
          `${dueCards.length} review cards are due today.`,
          { view: 'review' }
        )
      );
    }

    [...weakMap.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
      .forEach((topic) => {
        items.push(
          notification(
            `weak-topic-${topic.id}`,
            'weak-topic',
            'Weak topic',
            `${topic.nameVi || topic.name} has ${topic.count} weak cards.`,
            { view: 'coach', topicId: topic.id }
          )
        );
      });

    res.json({
      notifications: items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      unreadCount: items.filter((item) => !item.read).length
    });
  } catch (error) {
    next(error);
  }
}

export async function markNotificationsRead(req, res, next) {
  try {
    if (req.body.all === true) {
      const result = await Notification.updateMany(
        {
          user: req.user._id,
          read: false
        },
        {
          read: true,
          readAt: new Date()
        }
      );

      res.json({
        ok: true,
        readAll: true,
        modifiedCount: result.modifiedCount,
        persisted: true
      });
      return;
    }

    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter((id) => /^[0-9a-fA-F]{24}$/.test(String(id)))
      : [];

    if (ids.length) {
      await Notification.updateMany(
        {
          _id: { $in: ids },
          user: req.user._id
        },
        {
          read: true,
          readAt: new Date()
        }
      );
    }

    res.json({
      ok: true,
      readIds: ids,
      persisted: true
    });
  } catch (error) {
    next(error);
  }
}
