import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from './schema';
import { eq } from 'drizzle-orm';

async function main() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });
  await client.connect();
  const db = drizzle(client, { schema });

  console.log('🌱 Füge Demo-Liefergebiete hinzu...\n');

  // Restaurants holen
  const restaurants = await db.select().from(schema.restaurants);
  console.log(`🏪 ${restaurants.length} Restaurants gefunden`);

  if (restaurants.length === 0) {
    console.log('Keine Restaurants in der DB — bitte zuerst seed.ts ausführen.');
    await client.end();
    return;
  }

  // Für jedes Restaurant passende PLZ als Liefergebiete einfügen
  for (const r of restaurants) {
    // PLZ aus Adresse extrahieren
    const zipMatch = r.address?.match(/(\d{5})/);
    const ownZip = zipMatch ? zipMatch[1] : null;

    const areas: { restaurantId: number; zipCode: string }[] = [];

    if (ownZip) {
      // Eigene PLZ + benachbarte PLZ (fiktiv, basierend auf der Haupt-PLZ)
      const base = ownZip.slice(0, 4); // z.B. "4413"
      const lastDigit = parseInt(ownZip.slice(4, 5));

      // Eigene PLZ + die nächsten 4
      for (let i = 0; i < 5; i++) {
        const zip = base + ((lastDigit + i) % 10);
        areas.push({ restaurantId: r.id, zipCode: zip });
      }
      // Auch die vorherigen 2
      for (let i = 1; i <= 2; i++) {
        const prev = lastDigit - i;
        if (prev >= 0) {
          areas.push({ restaurantId: r.id, zipCode: base + prev });
        }
      }
    } else {
      // Fallback: allgemeine Dortmunder PLZ
      areas.push(
        { restaurantId: r.id, zipCode: '44135' },
        { restaurantId: r.id, zipCode: '44137' },
        { restaurantId: r.id, zipCode: '44139' },
        { restaurantId: r.id, zipCode: '44145' },
        { restaurantId: r.id, zipCode: '44147' },
      );
    }

    // Duplikate entfernen
    const unique = areas.filter((item, index, self) =>
      index === self.findIndex(t => t.zipCode === item.zipCode)
    );

    // Prüfen, welche bereits existieren
    const existing = await db.select().from(schema.deliveryAreas)
      .where(eq(schema.deliveryAreas.restaurantId, r.id));
    const existingZips = new Set(existing.map(e => e.zipCode));

    const toInsert = unique.filter(a => !existingZips.has(a.zipCode));

    if (toInsert.length > 0) {
      await db.insert(schema.deliveryAreas).values(toInsert);
      console.log(`  ✅ ${r.name}: ${toInsert.length} Liefergebiete hinzugefügt (${toInsert.map(a => a.zipCode).join(', ')})`);
    } else {
      console.log(`  ⏭️  ${r.name}: bereits vorhanden`);
    }
  }

  console.log('\n✅ Liefergebiete-Seed abgeschlossen!');
  await client.end();
}

main().catch((err) => {
  console.error('❌ Fehler:', err);
  process.exit(1);
});
