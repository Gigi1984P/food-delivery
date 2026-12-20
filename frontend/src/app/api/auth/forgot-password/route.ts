export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, users, passwordResetTokens } from '@food-delivery/database';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import { sendPasswordReset } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ success: false, error: 'E-Mail erforderlich' }, { status: 400 });
    }

    const userRows = await db.select().from(users).where(eq(users.email, email));
    if (userRows.length === 0) {
      // Sicherheit: Gleiche Antwort wie bei existierendem User
      return NextResponse.json({ success: true, message: 'Wenn ein Konto existiert, wurde eine E-Mail gesendet.' });
    }

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 Stunde

    await db.insert(passwordResetTokens).values({ email, token, expiresAt });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://food-delivery-plantone.vercel.app'}/reset-password?token=${token}`;
    await sendPasswordReset(email, resetUrl);

    return NextResponse.json({ success: true, message: 'Wenn ein Konto existiert, wurde eine E-Mail gesendet.' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Anfrage fehlgeschlagen' }, { status: 500 });
  }
}
