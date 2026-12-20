export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, users } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, error: 'Nicht authentifiziert' },
        { status: 401 }
      );
    }

    const token = authHeader.slice(7);
    const payload = await verifyToken(token);
    if (!payload?.userId) {
      return NextResponse.json(
        { success: false, error: 'Ungültiger Token' },
        { status: 401 }
      );
    }

    const userRows = await db.select().from(users).where(eq(users.id, Number(payload.userId)));
    if (userRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'User nicht gefunden' },
        { status: 404 }
      );
    }

    const user = userRows[0];
    return NextResponse.json({
      success: true,
      data: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  } catch (error) {
    console.error('Me error:', error);
    return NextResponse.json(
      { success: false, error: 'Fehler beim Laden des Profils' },
      { status: 500 }
    );
  }
}
