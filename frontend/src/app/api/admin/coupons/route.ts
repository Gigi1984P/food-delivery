export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, coupons } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Nicht authentifiziert' }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload?.userId || payload.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Keine Berechtigung' }, { status: 403 });
    }

    const { code, discountPercent, validUntil, maxUsage } = await request.json();
    if (!code || !discountPercent || !validUntil) {
      return NextResponse.json({ success: false, error: 'Code, Rabatt und Gültigkeit erforderlich' }, { status: 400 });
    }

    const [coupon] = await db.insert(coupons).values({
      code: code.toUpperCase(),
      discountPercent: Number(discountPercent),
      validUntil: new Date(validUntil),
      maxUsage: maxUsage ? Number(maxUsage) : null,
    }).returning();

    return NextResponse.json({ success: true, data: coupon }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Coupon konnte nicht erstellt werden' }, { status: 500 });
  }
}
