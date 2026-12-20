export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { db, users } from '@food-delivery/database';

export async function GET() {
  try {
    const allUsers = await db.select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      createdAt: users.createdAt,
    }).from(users);
    return NextResponse.json({ success: true, data: allUsers });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'User konnten nicht geladen werden' }, { status: 500 });
  }
}
