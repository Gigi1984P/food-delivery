export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, users } from '@food-delivery/database';
import { createToken, verifyPassword } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'E-Mail und Passwort erforderlich' },
        { status: 400 }
      );
    }

    const userRows = await db.select().from(users).where(eq(users.email, email));
    if (userRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Ungültige Anmeldedaten' },
        { status: 401 }
      );
    }

    const user = userRows[0];
    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Ungültige Anmeldedaten' },
        { status: 401 }
      );
    }

    const token = await createToken({ userId: user.id, email: user.email, role: user.role });

    return NextResponse.json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
        token,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Anmeldung fehlgeschlagen' },
      { status: 500 }
    );
  }
}
