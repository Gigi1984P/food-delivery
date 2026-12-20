export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, users } from '@food-delivery/database';
import { createToken, hashPassword } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, role } = await request.json();

    if (!email || !password || password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'E-Mail und Passwort (min. 6 Zeichen) erforderlich' },
        { status: 400 }
      );
    }

    const existing = await db.select().from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      return NextResponse.json(
        { success: false, error: 'E-Mail bereits registriert' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const userRole = role === 'restaurant' ? 'restaurant' : 'customer';

    const [user] = await db
      .insert(users)
      .values({ email, passwordHash, name: name || null, role: userRole })
      .returning({ id: users.id, email: users.email, name: users.name, role: users.role });

    const token = await createToken({ userId: user.id, email: user.email, role: user.role });

    return NextResponse.json({
      success: true,
      data: { user, token },
    }, { status: 201 });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { success: false, error: 'Registrierung fehlgeschlagen' },
      { status: 500 }
    );
  }
}
