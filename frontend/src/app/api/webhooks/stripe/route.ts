export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, orders, orderItems, restaurants, users } from '@food-delivery/database';
import { eq } from 'drizzle-orm';
import { getStripe } from '@food-delivery/stripe';
import { sendOrderConfirmation } from '@/lib/email';
import { createNotification } from '@/lib/notifications';

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ received: true });

  const payload = await request.text();
  const sig = request.headers.get('stripe-signature');

  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, sig || '', process.env.STRIPE_WEBHOOK_SECRET || '');
  } catch (err: any) {
    console.error('Webhook error:', err.message);
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any;
    const { userId, restaurantId, deliveryAddress, estimatedDelivery, userPhone } = session.metadata || {};

    const [order] = await db.insert(orders).values({
      userId: Number(userId),
      restaurantId: Number(restaurantId),
      totalAmount: String(session.amount_total ? session.amount_total / 100 : 0),
      deliveryAddress,
      stripePaymentIntentId: session.payment_intent,
      estimatedDelivery: estimatedDelivery ? new Date(estimatedDelivery) : null,
      userPhone: userPhone || null,
      paymentStatus: 'paid',
    }).returning();

    // E-Mail
    const userRows = await db.select().from(users).where(eq(users.id, Number(userId)));
    if (userRows.length > 0) {
      await sendOrderConfirmation(userRows[0].email, order.id, String(order.totalAmount));
    }

    // Notification für Restaurant
    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, Number(restaurantId)));
    if (restaurantRows.length > 0) {
      await createNotification(
        'new_order',
        `Neue Bestellung #${order.id}`,
        `Eine neue Bestellung im Wert von ${Number(order.totalAmount).toFixed(2)} € wurde aufgegeben.`,
        { orderId: order.id, restaurantId: Number(restaurantId) }
      );
    }
  }

  return NextResponse.json({ received: true });
}
