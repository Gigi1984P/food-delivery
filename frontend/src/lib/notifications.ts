import { db, notifications } from '@food-delivery/database';

export async function createNotification(type: string, title: string, message?: string, data?: any) {
  try {
    await db.insert(notifications).values({
      type,
      title,
      message,
      data,
    });
  } catch (e) {
    console.error('Notification creation failed:', e);
  }
}
