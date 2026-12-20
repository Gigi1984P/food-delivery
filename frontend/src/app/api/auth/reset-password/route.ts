export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, passwordResetTokens, users } from '@food-delivery/database';
import { eq } from 'drizzle-orm';
import { hashPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json();
    if (!token || !password || password.length < 6) {
      return NextResponse.json({ success: false, error: 'Token und Passwort (min. 6 Zeichen) erforderlich' }, { status: 400 });
    }

    const tokenRows = await db.select().from(passwordResetTokens).where(eq(passwordResetTokens.token, token));
    if (tokenRows.length === 0 || tokenRows[0].used || new Date() > new Date(tokenRows[0].expiresAt)) {
      return NextResponse.json({ success: false, error: 'Ungültiger oder abgelaufener Token' }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    await db.update(users).set({ passwordHash }).where(eq(users.email, tokenRows[0].email));
    await db.update(passwordResetTokens).set({ used: true }).where(eq(passwordResetTokens.id, tokenRows[0].id));

    return NextResponse.json({ success: true, message: 'Passwort wurde zurückgesetzt.' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Zurücksetzen fehlgeschlagen' }, { status: 500 });
  }
}
