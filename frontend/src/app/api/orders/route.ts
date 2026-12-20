export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, orders, orderItems, restaurants, users } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';

import { sendOrderConfirmation } from '@/lib/email';

function isRestaurantOpen(openingHours: any[]): boolean {
  if (!openingHours || openingHours.length === 0) return true;
  const now = new Date();
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = dayNames[now.getDay()];
  const current = now.getHours() * 60 + now.getMinutes();
  const todayHours = openingHours.find((h: any) => h.day === today);
  if (!todayHours) return false;
  const [openH, openM] = todayHours.open.split(':').map(Number);
  const [closeH, closeM] = todayHours.close.split(':').map(Number);
  return current >= (openH * 60 + openM) && current <= (closeH * 60 + closeM);
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Nicht authentifiziert' }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload?.userId) {
      return NextResponse.json({ success: false, error: 'Ungültiger Token' }, { status: 401 });
    }

    const userOrders = await db.select().from(orders).where(eq(orders.userId, Number(payload.userId)));
    return NextResponse.json({ success: true, data: userOrders });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Bestellungen konnten nicht geladen werden' }, { status: 500 });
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

    const { restaurantId, items, deliveryAddress } = await request.json();

    if (!restaurantId || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ success: false, error: 'Restaurant und mindestens ein Gericht erforderlich' }, { status: 400 });
    }

    // Restaurant laden und prüfen
    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, Number(restaurantId)));
    if (restaurantRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Restaurant nicht gefunden' }, { status: 404 });
    }
    const restaurant = restaurantRows[0];

    if (!restaurant.isApproved) {
      return NextResponse.json({ success: false, error: 'Restaurant wurde noch nicht freigeschaltet' }, { status: 400 });
    }

    // 4: Öffnungszeiten prüfen
    if (!isRestaurantOpen(restaurant.openingHours as any[] || [])) {
      return NextResponse.json({ success: false, error: 'Restaurant ist momentan geschlossen' }, { status: 400 });
    }

    const totalAmount = items.reduce((sum: number, item: any) => sum + (Number(item.unitPrice) * item.quantity), 0);

    const [order] = await db.insert(orders).values({
      userId: Number(payload.userId),
      restaurantId: Number(restaurantId),
      totalAmount: String(totalAmount),
      deliveryAddress,
    }).returning();

    const orderItemValues = items.map((item: any) => ({
      orderId: order.id,
      menuItemId: Number(item.menuItemId),
      quantity: Number(item.quantity),
      unitPrice: String(item.unitPrice),
    }));

    await db.insert(orderItems).values(orderItemValues);

    // Bestellbestätigung per E-Mail
    const userRows = await db.select().from(users).where(eq(users.id, Number(payload.userId)));
    if (userRows.length > 0) {
      await sendOrderConfirmation(userRows[0].email, order.id, String(totalAmount));
    }

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Bestellung konnte nicht erstellt werden' }, { status: 500 });
  }
}
