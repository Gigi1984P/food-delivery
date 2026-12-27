import { Client } from 'pg';

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  // Coupons einfügen
  await client.query(`INSERT INTO coupons (code, discount_percent, valid_until, max_usage, active) VALUES ('BENVENUTO20', 20, NOW() + INTERVAL '90 days', 100, true), ('NAPOLI15', 15, NOW() + INTERVAL '60 days', 200, true), ('AMICI10', 10, NOW() + INTERVAL '180 days', 500, true), ('FLASH25NA', 25, NOW() + INTERVAL '7 days', 50, true) ON CONFLICT (code) DO NOTHING`);
  
  // Restaurants und Kunden holen
  const rRes = await client.query("SELECT id FROM restaurants WHERE address LIKE '%Napoli%' ORDER BY id");
  const restaurants = rRes.rows;
  const uRes = await client.query("SELECT id FROM users WHERE email LIKE 'demo-%-napoli@fooddelivery.test' ORDER BY id");
  const customers = uRes.rows;
  
  console.log(`Found ${restaurants.length} restaurants and ${customers.length} customers`);

  // Favorites
  for (let i = 0; i < customers.length; i++) {
    const favCount = 2 + (i % 2);
    for (let j = 0; j < favCount; j++) {
      await client.query('INSERT INTO favorites (user_id, restaurant_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [customers[i].id, restaurants[(i + j) % restaurants.length].id]);
    }
  }
  
  // Notifications
  await client.query(`INSERT INTO notifications (type, title, message, read, data) VALUES ('restaurant_registered', 'Nuovo ristorante registrato', 'L Antica Pizzeria da Michele si è registrato.', false, '{}'), ('restaurant_registered', 'Nuovo ristorante registrato', 'Sorbillo si è registrato.', true, '{}'), ('order_placed', 'Nuovo ordine ricevuto', 'Ordine di 24,50 €.', false, '{}'), ('order_placed', 'Nuovo ordine ricevuto', 'Ordine di 37,75 €.', false, '{}'), ('review_received', 'Nuova recensione ricevuta', '5 stelle ricevute.', false, '{}')`);
  
  console.log('✅ Napoli Seed completato!');
  await client.end();
}

main().catch((err) => {
  console.error('❌ Fehler:', err);
  process.exit(1);
});
