export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, users } from '@food-delivery/database';
import { hashPassword } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import { createNotification } from '@/lib/notifications';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, role } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'E-Mail und Passwort sind erforderlich' }, { status: 400 });
    }

    const existingUsers = await db.select().from(users).where(eq(users.email, email));
    if (existingUsers.length > 0) {
      return NextResponse.json({ success: false, error: 'E-Mail bereits registriert' }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const [user] = await db.insert(users).values({
      email,
      passwordHash,
      name,
      role: role || 'customer',
    }).returning();

    // Notification für Admin
    await createNotification(
      'new_user',
      `Neuer ${role || 'Kunde'} registriert`,
      `${name || email} hat sich als ${role || 'customer'} registriert.`,
      { userId: user.id, email: user.email }
    );

    return NextResponse.json({ success: true, data: { id: user.id, email: user.email } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Registrierung fehlgeschlagen' }, { status: 500 });
  }
}
