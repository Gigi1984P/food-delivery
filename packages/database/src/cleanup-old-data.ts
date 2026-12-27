import { Client } from 'pg';

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  console.log('🧹 Bereinige alte Dortmund-Daten...\n');

  // 1. Alte Restaurants finden (nicht aus Neapel)
  const oldRestaurants = await client.query(
    "SELECT id FROM restaurants WHERE address NOT LIKE '%Napoli%' OR address IS NULL"
  );
  const oldRestaurantIds = oldRestaurants.rows.map(r => r.id);
  console.log(`📍 ${oldRestaurantIds.length} alte Restaurants gefunden`);

  if (oldRestaurantIds.length > 0) {
    const idList = oldRestaurantIds.join(',');

    // 3. reviews löschen (via orders, VOR orders!)
    const reviewsRes = await client.query(
      `DELETE FROM reviews WHERE order_id IN (SELECT id FROM orders WHERE restaurant_id IN (${idList}))`
    );
    console.log(`  🗑️  ${reviewsRes.rowCount} reviews gelöscht`);

    // 4. orderItems löschen (über orders)
    const orderItemsRes = await client.query(
      `DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE restaurant_id IN (${idList}))`
    );
    console.log(`  🗑️  ${orderItemsRes.rowCount} order_items gelöscht`);

    // 5. couponUsages löschen (über orders)
    const couponUsagesRes = await client.query(
      `DELETE FROM coupon_usages WHERE order_id IN (SELECT id FROM orders WHERE restaurant_id IN (${idList}))`
    );
    console.log(`  🗑️  ${couponUsagesRes.rowCount} coupon_usages gelöscht`);

    // 6. orders löschen
    const ordersRes = await client.query(
      `DELETE FROM orders WHERE restaurant_id IN (${idList})`
    );
    console.log(`  🗑️  ${ordersRes.rowCount} orders gelöscht`);

    // 6. favorites löschen
    const favRes = await client.query(
      `DELETE FROM favorites WHERE restaurant_id IN (${idList})`
    );
    console.log(`  🗑️  ${favRes.rowCount} favorites gelöscht`);

    // 7. deliveryAreas löschen
    const areaRes = await client.query(
      `DELETE FROM delivery_areas WHERE restaurant_id IN (${idList})`
    );
    console.log(`  🗑️  ${areaRes.rowCount} delivery_areas gelöscht`);

    // 8. menuItems löschen
    const menuRes = await client.query(
      `DELETE FROM menu_items WHERE restaurant_id IN (${idList})`
    );
    console.log(`  🗑️  ${menuRes.rowCount} menu_items gelöscht`);

    // 9. notifications löschen (mit restaurantId Bezug)
    const notifRes = await client.query(
      `DELETE FROM notifications WHERE (data->>'restaurantId')::int IN (${idList})`
    );
    console.log(`  🗑️  ${notifRes.rowCount} notifications gelöscht`);

    // 10. Restaurants löschen
    const restRes = await client.query(
      `DELETE FROM restaurants WHERE id IN (${idList})`
    );
    console.log(`  🗑️  ${restRes.rowCount} restaurants gelöscht`);
  }

  // 11. Alte Adressen löschen (von gelöschten Usern oder nicht-Napoli)
  const oldAddr = await client.query(
    "DELETE FROM user_addresses WHERE zip_code NOT LIKE '801%' RETURNING id"
  );
  console.log(`📍 ${oldAddr.rowCount} alte Adressen gelöscht`);

  // 12. Alte Benutzer löschen (nicht Napoli, nicht aktueller Admin)
  const oldUsers = await client.query(
    "DELETE FROM users WHERE email NOT LIKE '%-napoli@fooddelivery.test' AND email NOT LIKE 'admin-napoli@%' RETURNING id"
  );
  console.log(`\n👤 ${oldUsers.rowCount} alte Benutzer gelöscht`);

  // 13. Alte Coupons löschen (die nicht mit Napoli zu tun haben)
  const oldCoupons = await client.query(
    "DELETE FROM coupons WHERE code NOT IN ('BENVENUTO20', 'NAPOLI15', 'AMICI10', 'FLASH25NA') RETURNING id"
  );
  console.log(`🎟️  ${oldCoupons.rowCount} alte Coupons gelöscht`);

  // 14. Passwort-Reset-Tokens bereinigen
  await client.query('DELETE FROM password_reset_tokens');
  console.log(`🔐 Reset-Tokens geleert`);

  console.log('\n✅ Bereinigung abgeschlossen!');
  await client.end();
}

main().catch((err) => {
  console.error('❌ Fehler:', err);
  process.exit(1);
});
