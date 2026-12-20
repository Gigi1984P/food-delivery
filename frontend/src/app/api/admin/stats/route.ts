export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { db, orders, restaurants, users, menuItems } from '@food-delivery/database';
import { sql } from 'drizzle-orm';

export async function GET() {
  try {
    const totalOrders = await db.select({ count: sql<string>`count(*)` }).from(orders);
    const totalRestaurants = await db.select({ count: sql<string>`count(*)` }).from(restaurants);
    const totalUsers = await db.select({ count: sql<string>`count(*)` }).from(users);
    const totalMenuItems = await db.select({ count: sql<string>`count(*)` }).from(menuItems);

    const revenueResult = await db.select({
      total: sql<string>`COALESCE(SUM(${orders.totalAmount}), 0)`,
    }).from(orders);

    const statusCounts = await db.select({
      status: orders.status,
      count: sql<string>`count(*)`,
    }).from(orders).groupBy(orders.status);

    return NextResponse.json({
      success: true,
      data: {
        totalOrders: Number(totalOrders[0]?.count || 0),
        totalRestaurants: Number(totalRestaurants[0]?.count || 0),
        totalUsers: Number(totalUsers[0]?.count || 0),
        totalMenuItems: Number(totalMenuItems[0]?.count || 0),
        totalRevenue: Number(revenueResult[0]?.total || 0),
        statusCounts: statusCounts.map(s => ({
          status: s.status,
          count: Number(s.count),
        })),
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json(
      { success: false, error: 'Statistiken konnten nicht geladen werden' },
      { status: 500 }
    );
  }
}
