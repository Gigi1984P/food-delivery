export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants, reviews, deliveryAreas } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq, sql, ilike, inArray } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const postalCode = searchParams.get('postalCode');

    let all;
    if (postalCode) {
      const cleanPostal = postalCode.trim();
      // Restaurants finden, die diese PLZ explizit in deliveryAreas haben
      const areaMatches = await db.select({ restaurantId: deliveryAreas.restaurantId })
        .from(deliveryAreas)
        .where(ilike(deliveryAreas.zipCode, `%${cleanPostal}%`));
      const matchedIds = [...new Set(areaMatches.map(m => m.restaurantId))];

      if (matchedIds.length > 0) {
        all = await db.select().from(restaurants).where(inArray(restaurants.id, matchedIds));
      } else {
        // Fallback: String-Match auf Adresse (alte Daten)
        all = await db.select().from(restaurants).where(ilike(restaurants.address, `%${cleanPostal}%`));
      }
    } else {
      all = await db.select().from(restaurants);
    }
    
    // Durchschnittsbewertungen laden
    const reviewStats = await db.select({
      restaurantId: reviews.restaurantId,
      avgRating: sql`AVG(${reviews.rating})`.mapWith(Number),
      count: sql`COUNT(*)`.mapWith(Number),
    }).from(reviews).groupBy(reviews.restaurantId);
    
    const statsMap = new Map(reviewStats.map(r => [r.restaurantId, r]));
    
    const enriched = all.map(r => ({
      ...r,
      avgRating: statsMap.get(r.id)?.avgRating || 0,
      reviewCount: statsMap.get(r.id)?.count || 0,
    }));
    
    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Restaurants konnten nicht geladen werden' }, { status: 500 });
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
    if (payload.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Nur Admin darf Restaurants anlegen' }, { status: 403 });
    }

    const { name, description, address, phone } = await request.json();
    if (!name) {
      return NextResponse.json({ success: false, error: 'Name ist erforderlich' }, { status: 400 });
    }

    const [restaurant] = await db.insert(restaurants).values({
      name, description, address, phone,
      isActive: false,
      isApproved: false,
    }).returning();

    return NextResponse.json({ success: true, data: restaurant }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Restaurant konnte nicht erstellt werden' }, { status: 500 });
  }
}
