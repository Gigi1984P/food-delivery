export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, orders } from '@food-delivery/database';

export async function GET() {
  try {
    const allOrders = await db.select().from(orders);
    return NextResponse.json({ success: true, data: allOrders });
  } catch (error) {
    console.error('GET /api/orders error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, restaurantId, totalAmount } = body;

    if (!userId || !restaurantId || !totalAmount) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const [newOrder] = await db
      .insert(orders)
      .values({
        userId: Number(userId),
        restaurantId: Number(restaurantId),
        totalAmount: String(totalAmount),
        status: 'pending',
      })
      .returning();

    return NextResponse.json({ success: true, data: newOrder }, { status: 201 });
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
