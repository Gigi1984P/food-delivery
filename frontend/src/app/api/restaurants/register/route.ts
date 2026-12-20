export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants, users } from '@food-delivery/database';
import { hashPassword, verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import { createNotification } from '@/lib/notifications';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, restaurantName, description, address, phone } = await request.json();

    if (!email || !password || !restaurantName) {
      return NextResponse.json({ success: false, error: 'E-Mail, Passwort und Restaurant-Name sind erforderlich' }, { status: 400 });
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
      role: 'restaurant',
    }).returning();

    const [restaurant] = await db.insert(restaurants).values({
      name: restaurantName,
      description,
      address,
      phone,
      ownerId: user.id,
      isActive: false,
      isApproved: false,
    }).returning();

    // Notification für Admin
    await createNotification(
      'new_restaurant',
      `Neues Restaurant registriert: ${restaurantName}`,
      `${name || email} hat das Restaurant "${restaurantName}" registriert und wartet auf Freigabe.`,
      { restaurantId: restaurant.id, userId: user.id }
    );

    return NextResponse.json({ success: true, data: { user, restaurant } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Registrierung fehlgeschlagen' }, { status: 500 });
  }
}
