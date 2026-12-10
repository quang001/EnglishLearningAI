import { Notification } from '../models/Notification.js';

export async function logUserNotification({ user, type = 'account', title, body = '', action = null, metadata = {} }) {
  if (!user || !title) return null;

  return Notification.create({
    user,
    type,
    title,
    body,
    action,
    metadata
  });
}
