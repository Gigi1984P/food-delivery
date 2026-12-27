import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from './schema';

const DEMO_PASSWORD_HASH = '$2b$12$8P/93TyeM5lkNFvagreh..dyAoEFo6Wk6kL7uk87OamN5dcHe6uEy'; // Demo123!

async function main() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });
  await client.connect();
  const db = drizzle(client, { schema });

  console.log('🌱 Starte Seed...\n');

  // ─── USERS ────────────────────────────────────────────────
  const customerUsers = await db.insert(schema.users).values([
    { email: 'demo-anna@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Anna Müller', phone: '0171-1234567', role: 'customer' },
    { email: 'demo-ben@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Ben Schmidt', phone: '0172-2345678', role: 'customer' },
    { email: 'demo-clara@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Clara Fischer', phone: '0173-3456789', role: 'customer' },
    { email: 'demo-david@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'David Weber', phone: '0174-4567890', role: 'customer' },
    { email: 'demo-elena@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Elena Hoffmann', phone: '0175-5678901', role: 'customer' },
  ]).returning();
  console.log(`👥 ${customerUsers.length} Kunden erstellt`);

  const adminUser = await db.insert(schema.users).values([
    { email: 'admin@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Admin User', phone: '0201-123456', role: 'admin' },
  ]).returning();
  console.log(`🔧 1 Admin erstellt`);

  // ─── RESTAURANT OWNERS ────────────────────────────────────
  const restaurantOwners = await db.insert(schema.users).values([
    { email: 'owner-sushi@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Kenji Tanaka', phone: '0211-987654', role: 'restaurant' },
    { email: 'owner-doener@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Mehmet Yilmaz', phone: '0231-876543', role: 'restaurant' },
    { email: 'owner-italia@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Giovanni Rossi', phone: '0241-765432', role: 'restaurant' },
    { email: 'owner-mexican@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Carlos Rivera', phone: '0251-654321', role: 'restaurant' },
    { email: 'owner-indian@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Rajesh Patel', phone: '0261-543210', role: 'restaurant' },
  ]).returning();
  console.log(`🏪 ${restaurantOwners.length} Restaurant-Besitzer erstellt`);

  // ─── RESTAURANTS ────────────────────────────────────────────
  const restaurants = await db.insert(schema.restaurants).values([
    {
      name: 'Sushi Master',
      description: 'Authentisches japanisches Sushi und Sashimi, frisch zubereitet von unserem Sushi-Meister.',
      address: 'Sushistrasse 12, 44135 Dortmund',
      phone: '0211-987654',
      ownerId: restaurantOwners[0].id,
      isActive: true,
      isApproved: true,
      lat: '51.5139',
      lng: '7.4653',
      deliveryRadiusKm: 7,
      deliveryTimeMin: 25,
      deliveryTimeMax: 45,
      openingHours: [
        { day: 0, open: '12:00', close: '22:00' },
        { day: 1, open: '11:30', close: '22:00' },
        { day: 2, open: '11:30', close: '22:00' },
        { day: 3, open: '11:30', close: '22:00' },
        { day: 4, open: '11:30', close: '22:00' },
        { day: 5, open: '11:30', close: '23:00' },
        { day: 6, open: '12:00', close: '23:00' },
      ],
      minOrderAmount: '15.00',
      shippingFee: '2.50',
    },
    {
      name: 'Oasis Döner',
      description: 'Der beste Döner in der Stadt! Frisches Fleisch, hausgemachte Soßen und knuspriges Brot.',
      address: 'Kebaballee 5, 44137 Dortmund',
      phone: '0231-876543',
      ownerId: restaurantOwners[1].id,
      isActive: true,
      isApproved: true,
      lat: '51.5080',
      lng: '7.4700',
      deliveryRadiusKm: 5,
      deliveryTimeMin: 15,
      deliveryTimeMax: 30,
      openingHours: [
        { day: 0, open: '11:00', close: '23:00' },
        { day: 1, open: '10:00', close: '24:00' },
        { day: 2, open: '10:00', close: '24:00' },
        { day: 3, open: '10:00', close: '24:00' },
        { day: 4, open: '10:00', close: '24:00' },
        { day: 5, open: '10:00', close: '24:00' },
        { day: 6, open: '11:00', close: '23:00' },
      ],
      minOrderAmount: '8.00',
      shippingFee: '1.50',
    },
    {
      name: 'La Bella Italia',
      description: 'Traditionelle italienische Küche mit hausgemachter Pasta und Steinofenpizza.',
      address: 'Piazza Roma 8, 44139 Dortmund',
      phone: '0241-765432',
      ownerId: restaurantOwners[2].id,
      isActive: true,
      isApproved: true,
      lat: '51.5200',
      lng: '7.4600',
      deliveryRadiusKm: 8,
      deliveryTimeMin: 30,
      deliveryTimeMax: 50,
      openingHours: [
        { day: 0, open: '12:00', close: '22:00' },
        { day: 1, open: '11:00', close: '22:00' },
        { day: 2, open: '11:00', close: '22:00' },
        { day: 3, open: '11:00', close: '22:00' },
        { day: 4, open: '11:00', close: '22:00' },
        { day: 5, open: '11:00', close: '23:00' },
        { day: 6, open: '12:00', close: '23:00' },
      ],
      minOrderAmount: '20.00',
      shippingFee: '3.00',
    },
    {
      name: 'Taco Loco',
      description: 'Mexikanische Street Food Spezialitäten: Tacos, Burritos, Quesadillas und mehr!',
      address: 'Calle Grande 15, 44145 Dortmund',
      phone: '0251-654321',
      ownerId: restaurantOwners[3].id,
      isActive: true,
      isApproved: true,
      lat: '51.5050',
      lng: '7.4750',
      deliveryRadiusKm: 6,
      deliveryTimeMin: 20,
      deliveryTimeMax: 40,
      openingHours: [
        { day: 0, open: '13:00', close: '22:00' },
        { day: 1, open: '12:00', close: '22:00' },
        { day: 2, open: '12:00', close: '22:00' },
        { day: 3, open: '12:00', close: '22:00' },
        { day: 4, open: '12:00', close: '23:00' },
        { day: 5, open: '12:00', close: '24:00' },
        { day: 6, open: '13:00', close: '24:00' },
      ],
      minOrderAmount: '12.00',
      shippingFee: '2.00',
    },
    {
      name: 'Spice of India',
      description: 'Aromatische indische Currys, Tandoori-Gerichte und frisches Naan-Brot.',
      address: 'Maharaja Street 22, 44147 Dortmund',
      phone: '0261-543210',
      ownerId: restaurantOwners[4].id,
      isActive: true,
      isApproved: true,
      lat: '51.5180',
      lng: '7.4500',
      deliveryRadiusKm: 8,
      deliveryTimeMin: 35,
      deliveryTimeMax: 55,
      openingHours: [
        { day: 0, open: '12:00', close: '22:30' },
        { day: 1, open: '11:30', close: '22:30' },
        { day: 2, open: '11:30', close: '22:30' },
        { day: 3, open: '11:30', close: '22:30' },
        { day: 4, open: '11:30', close: '22:30' },
        { day: 5, open: '11:30', close: '23:00' },
        { day: 6, open: '12:00', close: '23:00' },
      ],
      minOrderAmount: '18.00',
      shippingFee: '2.50',
    },
  ]).returning();
  console.log(`🏪 ${restaurants.length} Restaurants erstellt`);

  // ─── MENU ITEMS ─────────────────────────────────────────────
  const menuData: { restaurantIdx: number; items: Omit<typeof schema.menuItems.$inferInsert, 'id' | 'createdAt' | 'restaurantId'>[] }[] = [
    {
      restaurantIdx: 0,
      items: [
        { name: 'Salmon Nigiri (6 Stück)', description: 'Frischer Lachs auf japanischem Sushi-Reis', price: '9.50', category: 'Sushi', isAvailable: true },
        { name: 'Tuna Maki (8 Stück)', description: 'Thunfisch, Avocado und Sesam', price: '8.90', category: 'Sushi', isAvailable: true },
        { name: 'Sashimi Mix (12 Stück)', description: 'Auswahl an frischem Lachs, Thunfisch und Garnelen', price: '16.50', category: 'Sashimi', isAvailable: true },
        { name: 'Dragon Roll', description: 'Gebackene Garnelen, Avocado und Unagi-Sauce', price: '12.90', category: 'Special Rolls', isAvailable: true },
        { name: 'Edamame', description: 'Gedämpfte junge Sojabohnen mit Meersalz', price: '4.50', category: 'Vorspeisen', isAvailable: true },
        { name: 'Miso Suppe', description: 'Traditionelle japanische Misosuppe mit Tofu und Wakame', price: '3.50', category: 'Vorspeisen', isAvailable: true },
        { name: 'Gyoza (6 Stück)', description: 'Knusprig gebratene Teigtaschen mit Hähnchenfüllung', price: '6.90', category: 'Vorspeisen', isAvailable: true },
        { name: 'Tempura Garnelen', description: 'Knusprig frittierte Riesengarnelen', price: '10.50', category: 'Tempura', isAvailable: true },
        { name: 'Green Tea Mochi (3 Stück)', description: 'Klebrige Reiskuchen mit Matcha-Füllung', price: '5.50', category: 'Desserts', isAvailable: true },
        { name: 'Matcha Latte', description: 'Cremiger japanischer Grüntee-Latte', price: '4.00', category: 'Getränke', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 1,
      items: [
        { name: 'Klassischer Döner', description: 'Kalbfleisch mit Salat, Zwiebeln, Tomaten und Joghurtsauce im Fladenbrot', price: '6.50', category: 'Döner', isAvailable: true },
        { name: 'Döner Teller', description: 'Kalbfleisch über Pommes mit Salat und Sauce', price: '9.50', category: 'Teller', isAvailable: true },
        { name: 'Lahmacun', description: 'Dünnes türkisches Fladenbrot mit Hackfleischbelag', price: '4.50', category: 'Spezialitäten', isAvailable: true },
        { name: 'Falafel Wrap', description: 'Hausgemachte Falafel mit Hummus und Gemüse', price: '6.90', category: 'Vegetarisch', isAvailable: true },
        { name: 'Pommes Rot-Weiß', description: 'Knusprige Pommes mit Ketchup und Mayo', price: '3.50', category: 'Beilagen', isAvailable: true },
        { name: 'Türkischer Tee', description: 'Traditioneller schwarzer Tee', price: '2.00', category: 'Getränke', isAvailable: true },
        { name: 'Ayran', description: 'Erfrischendes türkisches Joghurtgetränk', price: '2.50', category: 'Getränke', isAvailable: true },
        { name: 'Baklava (3 Stück)', description: 'Süßes Blätterteiggebäck mit Walnüssen und Sirup', price: '4.50', category: 'Desserts', isAvailable: true },
        { name: 'Sucuk Teller', description: 'Türkische Knoblauchwurst mit Pommes und Salat', price: '11.50', category: 'Teller', isAvailable: true },
        { name: 'Kumpir', description: 'Ofenkartoffel mit Käse, Mais und Oliven', price: '7.50', category: 'Spezialitäten', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 2,
      items: [
        { name: 'Margherita', description: 'Tomatensauce, Mozzarella und frisches Basilikum', price: '8.90', category: 'Pizza', isAvailable: true },
        { name: 'Diavola', description: 'Scharfe Salami, Chili und Mozzarella', price: '11.50', category: 'Pizza', isAvailable: true },
        { name: 'Quattro Formaggi', description: 'Mozzarella, Gorgonzola, Parmesan und Pecorino', price: '12.90', category: 'Pizza', isAvailable: true },
        { name: 'Spaghetti Carbonara', description: 'Mit Ei, Guanciale, Pecorino und Pfeffer', price: '13.50', category: 'Pasta', isAvailable: true },
        { name: 'Penne Arrabbiata', description: 'Scharfe Tomatensauce mit Knoblauch und Chili', price: '10.90', category: 'Pasta', isAvailable: true },
        { name: 'Lasagna al Forno', description: 'Hausgemachte Lasagne mit Bolognese und Béchamelsauce', price: '14.50', category: 'Pasta', isAvailable: true },
        { name: 'Insalata Caprese', description: 'Frische Tomaten, Mozzarella und Basilikum mit Balsamico', price: '8.50', category: 'Vorspeisen', isAvailable: true },
        { name: 'Bruschetta', description: 'Knoblauch-Crostini mit Tomaten und Basilikum', price: '5.90', category: 'Vorspeisen', isAvailable: true },
        { name: 'Tiramisu', description: 'Klassisches italienisches Dessert mit Mascarpone und Espresso', price: '6.50', category: 'Desserts', isAvailable: true },
        { name: 'Panna Cotta', description: 'Cremiges Vanilledessert mit Beerenspiegel', price: '6.00', category: 'Desserts', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 3,
      items: [
        { name: 'Tacos al Pastor (3 Stück)', description: 'Mariniertes Schweinefleisch mit Ananas, Zwiebeln und Koriander', price: '9.50', category: 'Tacos', isAvailable: true },
        { name: 'Burrito Supreme', description: 'Riesen-Burrito mit Rindfleisch, Bohnen, Reis und Guacamole', price: '11.90', category: 'Burritos', isAvailable: true },
        { name: 'Quesadilla Hühnchen', description: 'Gegrillte Tortilla mit Hähnchen und Käse, dazu Sour Cream', price: '8.90', category: 'Quesadillas', isAvailable: true },
        { name: 'Nachos Grande', description: 'Überbackene Nachos mit Käse, Jalapeños, Salsa und Guacamole', price: '8.50', category: 'Vorspeisen', isAvailable: true },
        { name: 'Elote (Maiskolben)', description: 'Gegrillter Maiskolben mit Mayo, Käse und Chili', price: '4.50', category: 'Street Food', isAvailable: true },
        { name: 'Guacamole & Chips', description: 'Hausgemachte Guacamole mit knusprigen Tortilla-Chips', price: '5.90', category: 'Vorspeisen', isAvailable: true },
        { name: 'Churros (5 Stück)', description: 'Süße frittierte Teigstäbchen mit Zimt und Schokoladensauce', price: '5.50', category: 'Desserts', isAvailable: true },
        { name: 'Tres Leches', description: 'Sahne-Kuchen in drei Milchsaucen', price: '6.00', category: 'Desserts', isAvailable: true },
        { name: 'Margarita', description: 'Klassischer mexikanischer Cocktail mit Tequila und Limette', price: '7.50', category: 'Getränke', isAvailable: false },
        { name: 'Horchata', description: 'Süßes Reisgetränk mit Zimt', price: '3.50', category: 'Getränke', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 4,
      items: [
        { name: 'Butter Chicken', description: 'Zartes Hähnchen in cremiger Tomaten-Butter-Sauce', price: '13.50', category: 'Currys', isAvailable: true },
        { name: 'Palak Paneer', description: 'Spinatcurry mit hausgemachtem Frischkäse', price: '11.50', category: 'Currys', isAvailable: true },
        { name: 'Lamb Rogan Josh', description: 'Lammcurry mit Joghurt, Knoblauch und Gewürzen', price: '15.90', category: 'Currys', isAvailable: true },
        { name: 'Chicken Tikka Masala', description: 'Gegrillte Hähnchenstücke in aromatischer Tomatencreme', price: '13.90', category: 'Currys', isAvailable: true },
        { name: 'Dal Makhani', description: 'Schwarze Linsen in Butter und Sahne', price: '10.50', category: 'Currys', isAvailable: true },
        { name: 'Tandoori Chicken', description: 'Im Tandoor-Ofen gegrilltes Hähnchen mit Gewürzen', price: '12.50', category: 'Tandoori', isAvailable: true },
        { name: 'Naan Brot', description: 'Indisches Fladenbrot aus dem Tandoor', price: '2.50', category: 'Beilagen', isAvailable: true },
        { name: 'Basmati Reis', description: 'Duftender langkörniger Reis', price: '3.50', category: 'Beilagen', isAvailable: true },
        { name: 'Samosa (3 Stück)', description: 'Knusprige Teigtaschen mit Kartoffel-Erbsen-Füllung', price: '5.50', category: 'Vorspeisen', isAvailable: true },
        { name: 'Gulab Jamun (4 Stück)', description: 'Süße Milchbällchen in Rosenwasser-Sirup', price: '5.00', category: 'Desserts', isAvailable: true },
      ],
    },
  ];

  let menuItemsCount = 0;
  for (const r of menuData) {
    const restaurant = restaurants[r.restaurantIdx];
    const items = r.items.map(i => ({ ...i, restaurantId: restaurant.id }));
    await db.insert(schema.menuItems).values(items);
    menuItemsCount += items.length;
  }
  console.log(`🍣 ${menuItemsCount} Menü-Einträge erstellt`);

  // ─── USER ADDRESSES ───────────────────────────────────────
  const allCustomers = [...customerUsers];
  const addresses = await db.insert(schema.userAddresses).values([
    { userId: allCustomers[0].id, label: 'Zuhause', street: 'Hauptstraße 42', city: 'Dortmund', zipCode: '44135', isDefault: true },
    { userId: allCustomers[0].id, label: 'Büro', street: 'Industrieweg 12', city: 'Dortmund', zipCode: '44137', isDefault: false },
    { userId: allCustomers[1].id, label: 'Zuhause', street: 'Musterweg 8', city: 'Dortmund', zipCode: '44139', isDefault: true },
    { userId: allCustomers[2].id, label: 'Zuhause', street: 'Kirchstraße 15', city: 'Dortmund', zipCode: '44145', isDefault: true },
    { userId: allCustomers[3].id, label: 'Zuhause', street: 'Bergstraße 22a', city: 'Dortmund', zipCode: '44147', isDefault: true },
    { userId: allCustomers[3].id, label: 'Eltern', street: 'Talweg 3', city: 'Dortmund', zipCode: '44135', isDefault: false },
    { userId: allCustomers[4].id, label: 'Zuhause', street: 'Rosenweg 7', city: 'Dortmund', zipCode: '44137', isDefault: true },
  ]).returning();
  console.log(`📍 ${addresses.length} Adressen erstellt`);

  // ─── ORDERS ────────────────────────────────────────────────
  const orderStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled', 'archived'] as const;
  const paymentStatuses = ['pending', 'paid', 'failed', 'refunded'] as const;

  const ordersData: (typeof schema.orders.$inferInsert)[] = [];
  for (let i = 0; i < 20; i++) {
    const customer = allCustomers[i % allCustomers.length];
    const restaurant = restaurants[i % restaurants.length];
    const status = orderStatuses[i % orderStatuses.length];
    const paymentStatus = status === 'cancelled' ? 'failed' : status === 'delivered' ? 'paid' : paymentStatuses[i % paymentStatuses.length];
    const totalAmount = (15 + (i * 3.25)).toFixed(2);
    ordersData.push({
      userId: customer.id,
      restaurantId: restaurant.id,
      totalAmount,
      status,
      paymentStatus,
      deliveryAddress: `${customer.name}, Hauptstraße ${10 + i}, 4413${(i % 5) + 5} Dortmund`,
      shippingFee: (i % 3 === 0 ? '2.50' : '0.00'),
      userPhone: customer.phone,
      estimatedDelivery: new Date(Date.now() - (i * 86400000)),
    });
  }

  const createdOrders = await db.insert(schema.orders).values(ordersData).returning();
  console.log(`📦 ${createdOrders.length} Bestellungen erstellt`);

  // ─── ORDER ITEMS ────────────────────────────────────────────
  const orderItemsData: (typeof schema.orderItems.$inferInsert)[] = [];
  for (let i = 0; i < createdOrders.length; i++) {
    const order = createdOrders[i];
    const restaurant = restaurants.find(r => r.id === order.restaurantId)!;
    const restaurantMenu = menuData.find(m => restaurants[m.restaurantIdx].id === restaurant.id)?.items ?? [];
    
    if (restaurantMenu.length === 0) continue;

    // 2-4 Items per order
    const itemCount = 2 + (i % 3);
    for (let j = 0; j < itemCount; j++) {
      const menuItem = restaurantMenu[j % restaurantMenu.length];
      orderItemsData.push({
        orderId: order.id,
        menuItemId: 0, // Will be resolved after menu items are inserted... wait, we need actual IDs
        quantity: 1 + (j % 3),
        unitPrice: menuItem.price,
      });
    }
  }

  // Problem: We need the actual menuItem IDs. Since we bulk-inserted them, we didn't get returning().
  // Let's fetch them from DB.
  const allMenuItems = await db.select().from(schema.menuItems);
  const menuByRestaurant = new Map<number, typeof allMenuItems>();
  for (const item of allMenuItems) {
    if (!menuByRestaurant.has(item.restaurantId)) menuByRestaurant.set(item.restaurantId, []);
    menuByRestaurant.get(item.restaurantId)!.push(item);
  }

  const finalOrderItems: (typeof schema.orderItems.$inferInsert)[] = [];
  for (let i = 0; i < createdOrders.length; i++) {
    const order = createdOrders[i];
    if (!order.restaurantId) continue;
    const items = menuByRestaurant.get(order.restaurantId) ?? [];
    if (items.length === 0) continue;
    const itemCount = 2 + (i % 3);
    for (let j = 0; j < itemCount; j++) {
      const menuItem = items[j % items.length];
      finalOrderItems.push({
        orderId: order.id,
        menuItemId: menuItem.id,
        quantity: 1 + (j % 3),
        unitPrice: menuItem.price,
      });
    }
  }
  await db.insert(schema.orderItems).values(finalOrderItems);
  console.log(`🛒 ${finalOrderItems.length} Bestellpositionen erstellt`);

  // ─── REVIEWS ────────────────────────────────────────────────
  const reviewData: (typeof schema.reviews.$inferInsert)[] = [];
  const reviewComments = [
    'Super lecker und schnell geliefert!',
    'Gutes Essen, aber etwas teuer.',
    'Würde ich auf jeden Fall wieder bestellen.',
    'Qualität war leider nicht konstant.',
    'Absolut empfehlenswert!',
    'Portionen könnten größer sein.',
    'Frische Zutaten, toller Geschmack.',
    'Lieferung war pünktlich und freundlich.',
    'Hervorragende Präsentation.',
    'Nicht so gut wie erwartet, aber okay.',
  ];

  // Only review delivered orders
  const deliverableOrders = createdOrders.filter(o => o.status === 'delivered');
  for (let i = 0; i < Math.min(10, deliverableOrders.length); i++) {
    const order = deliverableOrders[i];
    reviewData.push({
      orderId: order.id,
      userId: order.userId!,
      restaurantId: order.restaurantId!,
      rating: 3 + (i % 3), // 3-5 stars
      comment: reviewComments[i % reviewComments.length],
    });
  }
  if (reviewData.length > 0) {
    await db.insert(schema.reviews).values(reviewData);
    console.log(`⭐ ${reviewData.length} Bewertungen erstellt`);
  }

  // ─── COUPONS ────────────────────────────────────────────────
  const coupons = await db.insert(schema.coupons).values([
    { code: 'WILLKOMMEN20', discountPercent: 20, validUntil: new Date(Date.now() + 90 * 86400000), maxUsage: 100, active: true },
    { code: 'SOMMER15', discountPercent: 15, validUntil: new Date(Date.now() + 60 * 86400000), maxUsage: 200, active: true },
    { code: 'FREUNDE10', discountPercent: 10, validUntil: new Date(Date.now() + 180 * 86400000), maxUsage: 500, active: true },
    { code: 'FLASH25', discountPercent: 25, validUntil: new Date(Date.now() + 7 * 86400000), maxUsage: 50, active: true },
  ]).returning();
  console.log(`🎟️  ${coupons.length} Coupons erstellt`);

  // ─── FAVORITES ─────────────────────────────────────────────
  const favoritesData: (typeof schema.favorites.$inferInsert)[] = [];
  for (let i = 0; i < allCustomers.length; i++) {
    const customer = allCustomers[i];
    // Each customer favorites 2-3 restaurants
    const favCount = 2 + (i % 2);
    for (let j = 0; j < favCount; j++) {
      favoritesData.push({
        userId: customer.id,
        restaurantId: restaurants[(i + j) % restaurants.length].id,
      });
    }
  }
  await db.insert(schema.favorites).values(favoritesData);
  console.log(`❤️  ${favoritesData.length} Favoriten erstellt`);

  // ─── NOTIFICATIONS ─────────────────────────────────────────
  await db.insert(schema.notifications).values([
    { type: 'restaurant_registered', title: 'Neues Restaurant registriert', message: 'Sushi Master hat sich registriert und wartet auf Freigabe.', read: false, data: { restaurantId: restaurants[0].id } },
    { type: 'restaurant_registered', title: 'Neues Restaurant registriert', message: 'Oasis Döner hat sich registriert und wartet auf Freigabe.', read: true, data: { restaurantId: restaurants[1].id } },
    { type: 'order_placed', title: 'Neue Bestellung eingegangen', message: 'Eine neue Bestellung über 24,50 € ist eingegangen.', read: false, data: { orderId: createdOrders[0].id } },
    { type: 'order_placed', title: 'Neue Bestellung eingegangen', message: 'Eine neue Bestellung über 37,75 € ist eingegangen.', read: false, data: { orderId: createdOrders[1].id } },
    { type: 'review_received', title: 'Neue Bewertung erhalten', message: 'Ein Kunde hat Ihr Restaurant mit 5 Sternen bewertet.', read: false, data: { restaurantId: restaurants[0].id } },
  ]);
  console.log(`🔔 5 Benachrichtigungen erstellt`);

  console.log('\n✅ Seed abgeschlossen!');
  await client.end();
}

main().catch((err) => {
  console.error('❌ Seed fehlgeschlagen:', err);
  process.exit(1);
});
