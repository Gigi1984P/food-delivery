export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants, menuItems, users, deliveryAreas } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import { getStripe } from '@food-delivery/stripe';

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

    const { restaurantId, items, deliveryAddress, userAddressId } = await request.json();
    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, Number(restaurantId)));
    if (restaurantRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Restaurant nicht gefunden' }, { status: 404 });
    }
    const restaurant = restaurantRows[0];

    // Mindestbestellwert prüfen
    const subtotal = items.reduce((s: number, i: any) => s + Number(i.price) * i.quantity, 0);
    const minOrder = Number(restaurant.minOrderAmount || 0);
    if (minOrder > 0 && subtotal < minOrder) {
      return NextResponse.json({ success: false, error: `Mindestbestellwert: ${minOrder.toFixed(2)} €` }, { status: 400 });
    }

    const shippingFee = Number(restaurant.shippingFee || 0);
    const total = subtotal + shippingFee;

    const userRows = await db.select().from(users).where(eq(users.id, Number(payload.userId)));
    const user = userRows[0];

    // Liefergebiet prüfen (PLZ aus Adresse extrahieren)
    const zipMatch = (deliveryAddress || '').match(/\b(\d{5})\b/);
    const deliveryZip = zipMatch ? zipMatch[1] : null;
    const areaRows = await db.select().from(deliveryAreas).where(eq(deliveryAreas.restaurantId, Number(restaurantId)));
    if (areaRows.length > 0 && deliveryZip) {
      const isInArea = areaRows.some(a => {
        const z = a.zipCode.trim();
        if (z.endsWith('*')) return deliveryZip.startsWith(z.slice(0, -1));
        return z === deliveryZip;
      });
      if (!isInArea) {
        return NextResponse.json({ success: false, error: `Dieses Restaurant liefert nicht an PLZ ${deliveryZip}. Bitte wähle eine andere Adresse.` }, { status: 400 });
      }
    }

    // Lieferzeit schätzen
    const now = new Date();
    const deliveryTimeMin = restaurant.deliveryTimeMin || 30;
    const estimatedDelivery = new Date(now.getTime() + deliveryTimeMin * 60000);

    const stripe = getStripe();
    if (!stripe) {
      return NextResponse.json({ success: false, error: 'Stripe nicht konfiguriert' }, { status: 500 });
    }

    const lineItems = items.map((item: any) => ({
      price_data: {
        currency: 'eur',
        product_data: { name: item.name },
        unit_amount: Math.round(Number(item.price) * 100),
      },
      quantity: item.quantity,
    }));

    if (shippingFee > 0) {
      lineItems.push({
        price_data: {
          currency: 'eur',
          product_data: { name: 'Versandkosten' },
          unit_amount: Math.round(shippingFee * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://food-delivery-plantone.vercel.app'}/order-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://food-delivery-plantone.vercel.app'}/cart`,
      customer_email: user.email,
      metadata: {
        userId: String(payload.userId),
        restaurantId: String(restaurantId),
        deliveryAddress: deliveryAddress || '',
        estimatedDelivery: estimatedDelivery.toISOString(),
        userPhone: user.phone || '',
      },
    });

    return NextResponse.json({ success: true, url: session.url });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    return NextResponse.json({ success: false, error: 'Checkout konnte nicht erstellt werden' }, { status: 500 });
  }
}
