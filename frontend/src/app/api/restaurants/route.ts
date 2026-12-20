export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';

export async function GET() {
  try {
    const allRestaurants = await db.select().from(restaurants);
    return NextResponse.json({ success: true, data: allRestaurants });
  } catch (error) {
    console.error('GET restaurants error:', error);
    return NextResponse.json(
      { success: false, error: 'Restaurants konnten nicht geladen werden' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Nicht authentifiziert' }, { status: 401 });
    }

    const token = authHeader.slice(7);
    const payload = await verifyToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ success: false, error: 'Ungültiger Token' }, { status: 401 });
    }

    const { name, description, address, phone } = await request.json();
    if (!name) {
      return NextResponse.json({ success: false, error: 'Name ist erforderlich' }, { status: 400 });
    }

    const [restaurant] = await db
      .insert(restaurants)
      .values({ name, description, address, phone, ownerId: Number(payload.userId) })
      .returning();

    return NextResponse.json({ success: true, data: restaurant }, { status: 201 });
  } catch (error) {
    console.error('POST restaurant error:', error);
    return NextResponse.json(
      { success: false, error: 'Restaurant konnte nicht erstellt werden' },
      { status: 500 }
    );
  }
}
