export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, notifications } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Nicht authentifiziert' }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload?.userId || payload.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Keine Berechtigung' }, { status: 403 });
    }

    const notifs = await db.select().from(notifications).orderBy(desc(notifications.createdAt)).limit(50);
    return NextResponse.json({ success: true, data: notifs });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Notifications konnten nicht geladen werden' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { id } = await request.json();
    await db.update(notifications).set({ read: true }).where(eq(notifications.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Update fehlgeschlagen' }, { status: 500 });
  }
}
