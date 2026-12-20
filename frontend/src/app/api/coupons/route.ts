export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, coupons, couponUsages } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq, and, gt } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const activeCoupons = await db.select().from(coupons).where(eq(coupons.active, true));
    const now = new Date();
    const valid = activeCoupons.filter((c) => new Date(c.validUntil) > now && (c.maxUsage === null || (c.usageCount || 0) < c.maxUsage));
    return NextResponse.json({ success: true, data: valid });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Coupons konnten nicht geladen werden' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Nicht authentifiziert' }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload?.userId) {
      return NextResponse.json({ success: false, error: 'Ungültiger Token' }, { status: 401 });
    }

    const { code, orderId } = await request.json();
    if (!code) return NextResponse.json({ success: false, error: 'Code erforderlich' }, { status: 400 });

    const couponRows = await db.select().from(coupons).where(eq(coupons.code, code.toUpperCase()));
    if (couponRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Ungültiger Code' }, { status: 400 });
    }
    const coupon = couponRows[0];
    if (!coupon.active || new Date(coupon.validUntil) <= new Date()) {
      return NextResponse.json({ success: false, error: 'Code abgelaufen' }, { status: 400 });
    }
    if (coupon.maxUsage !== null && (coupon.usageCount || 0) >= coupon.maxUsage) {
      return NextResponse.json({ success: false, error: 'Code ausgeschöpft' }, { status: 400 });
    }

    // Prüfen ob User schon genutzt
    const used = await db.select().from(couponUsages)
      .where(and(eq(couponUsages.couponId, coupon.id), eq(couponUsages.userId, Number(payload.userId))));
    if (used.length > 0) {
      return NextResponse.json({ success: false, error: 'Code bereits verwendet' }, { status: 400 });
    }

    await db.insert(couponUsages).values({ couponId: coupon.id, userId: Number(payload.userId), orderId: Number(orderId) });
    await db.update(coupons).set({ usageCount: (coupon.usageCount || 0) + 1 }).where(eq(coupons.id, coupon.id));

    return NextResponse.json({ success: true, data: { discountPercent: coupon.discountPercent } });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Coupon konnte nicht angewendet werden' }, { status: 500 });
  }
}
