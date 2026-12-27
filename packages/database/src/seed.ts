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

  console.log('🌱 Starte Neapel Seed...\n');

  // ─── USERS (Kunden) ─────────────────────────────────────────
  const customerUsers = await db.insert(schema.users).values([
    { email: 'demo-marco-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Marco Rossi', phone: '338-1234567', role: 'customer' },
    { email: 'demo-giulia-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Giulia Bianchi', phone: '339-2345678', role: 'customer' },
    { email: 'demo-luca-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Luca Verdi', phone: '340-3456789', role: 'customer' },
    { email: 'demo-anna-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Anna Esposito', phone: '341-4567890', role: 'customer' },
    { email: 'demo-francesco-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Francesco Romano', phone: '342-5678901', role: 'customer' },
  ]).returning();
  console.log(`👥 ${customerUsers.length} Kunden erstellt`);

  // ─── ADMIN ──────────────────────────────────────────────────
  const adminUser = await db.insert(schema.users).values([
    { email: 'admin-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Admin Napoli', phone: '081-123456', role: 'admin' },
  ]).returning();
  console.log(`🔧 1 Admin erstellt`);

  // ─── RESTAURANT OWNERS ─────────────────────────────────────
  const restaurantOwners = await db.insert(schema.users).values([
    { email: 'owner-michele-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Antonio Michele', phone: '081-987654', role: 'restaurant' },
    { email: 'owner-sorbillo-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Gino Sorbillo', phone: '081-876543', role: 'restaurant' },
    { email: 'owner-starita-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Antonio Starita', phone: '081-765432', role: 'restaurant' },
    { email: 'owner-nennella-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Carmine Nennella', phone: '081-654321', role: 'restaurant' },
    { email: 'owner-bellini-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Roberto Bellini', phone: '081-543210', role: 'restaurant' },
    { email: 'owner-portalba-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: "Maria Port'Alba", phone: '081-432109', role: 'restaurant' },
  ]).returning();
  console.log(`🏪 ${restaurantOwners.length} Restaurant-Besitzer erstellt`);

  // ─── RESTAURANTS ────────────────────────────────────────────
  const restaurants = await db.insert(schema.restaurants).values([
    {
      name: "L'Antica Pizzeria da Michele",
      description: 'Die echte neapolitanische Pizza seit 1870. Luftiger Teig, frische Zutaten, Holzofen.',
      address: 'Via Cesare Sersale 1, 80139 Napoli',
      phone: '081-987654',
      ownerId: restaurantOwners[0].id,
      isActive: true,
      isApproved: true,
      lat: '40.8500',
      lng: '14.2680',
      deliveryRadiusKm: 5,
      deliveryTimeMin: 20,
      deliveryTimeMax: 40,
      openingHours: [
        { day: 'monday', open: '11:00', close: '23:00' },
        { day: 'tuesday', open: '11:00', close: '23:00' },
        { day: 'wednesday', open: '11:00', close: '23:00' },
        { day: 'thursday', open: '11:00', close: '23:00' },
        { day: 'friday', open: '11:00', close: '24:00' },
        { day: 'saturday', open: '11:00', close: '24:00' },
        { day: 'sunday', open: '11:00', close: '23:00' },
      ],
      minOrderAmount: '10.00',
      shippingFee: '1.50',
    },
    {
      name: 'Sorbillo',
      description: 'Historische Pizzeria im Herzen der Altstadt. Hoher, luftiger Teig mit echten Zutaten.',
      address: 'Via dei Tribunali 32, 80138 Napoli',
      phone: '081-876543',
      ownerId: restaurantOwners[1].id,
      isActive: true,
      isApproved: true,
      lat: '40.8510',
      lng: '14.2580',
      deliveryRadiusKm: 4,
      deliveryTimeMin: 20,
      deliveryTimeMax: 35,
      openingHours: [
        { day: 'monday', open: '12:00', close: '23:30' },
        { day: 'tuesday', open: '12:00', close: '23:30' },
        { day: 'wednesday', open: '12:00', close: '23:30' },
        { day: 'thursday', open: '12:00', close: '23:30' },
        { day: 'friday', open: '12:00', close: '24:00' },
        { day: 'saturday', open: '12:00', close: '24:00' },
        { day: 'sunday', open: '12:00', close: '23:00' },
      ],
      minOrderAmount: '8.00',
      shippingFee: '1.00',
    },
    {
      name: 'Pizzeria Starita',
      description: 'Berühmte neapolitanische Pizzeria mit Holzofen. Spezialitäten: Pizza Fritta und Angioletto.',
      address: 'Via Materdei 27, 80136 Napoli',
      phone: '081-765432',
      ownerId: restaurantOwners[2].id,
      isActive: true,
      isApproved: true,
      lat: '40.8520',
      lng: '14.2480',
      deliveryRadiusKm: 6,
      deliveryTimeMin: 25,
      deliveryTimeMax: 45,
      openingHours: [
        { day: 'monday', open: '12:00', close: '23:00' },
        { day: 'tuesday', open: '12:00', close: '23:00' },
        { day: 'wednesday', open: '12:00', close: '23:00' },
        { day: 'thursday', open: '12:00', close: '23:00' },
        { day: 'friday', open: '12:00', close: '24:00' },
        { day: 'saturday', open: '12:00', close: '24:00' },
        { day: 'sunday', open: '12:00', close: '23:00' },
      ],
      minOrderAmount: '10.00',
      shippingFee: '2.00',
    },
    {
      name: 'Trattoria Nennella',
      description: 'Traditionelle Trattoria in der Altstadt. Hausgemachte neapolitanische Küche zu fairen Preisen.',
      address: 'Vico Lungo Teatro Nuovo 103, 80134 Napoli',
      phone: '081-654321',
      ownerId: restaurantOwners[3].id,
      isActive: true,
      isApproved: true,
      lat: '40.8480',
      lng: '14.2550',
      deliveryRadiusKm: 3,
      deliveryTimeMin: 20,
      deliveryTimeMax: 35,
      openingHours: [
        { day: 'monday', open: '12:00', close: '15:00' },
        { day: 'tuesday', open: '12:00', close: '15:00' },
        { day: 'wednesday', open: '12:00', close: '15:00' },
        { day: 'thursday', open: '12:00', close: '15:00' },
        { day: 'friday', open: '12:00', close: '15:00' },
        { day: 'saturday', open: '12:00', close: '15:00' },
        { day: 'sunday', open: '12:00', close: '15:00' },
      ],
      minOrderAmount: '12.00',
      shippingFee: '1.50',
    },
    {
      name: 'Osteria Il Bellini',
      description: 'Elegante Osteria nahe dem Teatro Bellini. Spezialitäten aus dem Meer und neapolitanische Tradition.',
      address: 'Via Santa Maria di Costantinopoli 79, 80138 Napoli',
      phone: '081-543210',
      ownerId: restaurantOwners[4].id,
      isActive: true,
      isApproved: true,
      lat: '40.8490',
      lng: '14.2520',
      deliveryRadiusKm: 5,
      deliveryTimeMin: 30,
      deliveryTimeMax: 50,
      openingHours: [
        { day: 'monday', open: '19:00', close: '23:00' },
        { day: 'tuesday', open: '19:00', close: '23:00' },
        { day: 'wednesday', open: '19:00', close: '23:00' },
        { day: 'thursday', open: '19:00', close: '23:00' },
        { day: 'friday', open: '19:00', close: '24:00' },
        { day: 'saturday', open: '19:00', close: '24:00' },
        { day: 'sunday', open: '12:00', close: '15:00' },
      ],
      minOrderAmount: '25.00',
      shippingFee: '3.00',
    },
    {
      name: "Antica Pizzeria Port'Alba",
      description: 'Die älteste Pizzeria Neapels, seit 1738 aktiv. Geschichte und Tradition in jedem Bissen.',
      address: "Via Port'Alba 18, 80134 Napoli",
      phone: '081-432109',
      ownerId: restaurantOwners[5].id,
      isActive: true,
      isApproved: true,
      lat: '40.8470',
      lng: '14.2500',
      deliveryRadiusKm: 4,
      deliveryTimeMin: 20,
      deliveryTimeMax: 35,
      openingHours: [
        { day: 'monday', open: '11:00', close: '23:00' },
        { day: 'tuesday', open: '11:00', close: '23:00' },
        { day: 'wednesday', open: '11:00', close: '23:00' },
        { day: 'thursday', open: '11:00', close: '23:00' },
        { day: 'friday', open: '11:00', close: '24:00' },
        { day: 'saturday', open: '11:00', close: '24:00' },
        { day: 'sunday', open: '11:00', close: '23:00' },
      ],
      minOrderAmount: '8.00',
      shippingFee: '1.00',
    },
  ]).returning();
  console.log(`🏪 ${restaurants.length} Restaurants erstellt`);

  // ─── MENU ITEMS ─────────────────────────────────────────────
  const menuData = [
    {
      restaurantIdx: 0,
      items: [
        { name: 'Margherita', description: 'San Marzano Tomaten, Büffelmozzarella, frisches Basilikum', price: '5.50', category: 'Pizza', isAvailable: true },
        { name: 'Marinara', description: 'Tomaten, Knoblauch, Oregano, natives Olivenöl', price: '4.50', category: 'Pizza', isAvailable: true },
        { name: 'Pizza Fritta', description: 'Frittierter Pizzateig mit Ricotta, Salami und Pfeffer', price: '6.00', category: 'Spezialitäten', isAvailable: true },
        { name: 'Calzone', description: 'Gefüllt mit Ricotta, Salami und Mozzarella', price: '7.00', category: 'Pizza', isAvailable: true },
        { name: 'Pommes Frites', description: 'Frisch frittierte, knusprige Kartoffeln', price: '3.50', category: 'Beilagen', isAvailable: true },
        { name: 'Coca-Cola', description: 'Dose 33cl', price: '2.50', category: 'Getränke', isAvailable: true },
        { name: 'Birra Peroni', description: 'Italienisches Hellbier, 33cl', price: '3.50', category: 'Getränke', isAvailable: true },
        { name: 'Sfogliatella', description: 'Typisch neapolitanisches Schneckengebäck', price: '3.00', category: 'Desserts', isAvailable: true },
        { name: 'Babà', description: 'Neapolitanischer Rumsavarin', price: '3.50', category: 'Desserts', isAvailable: true },
        { name: 'Quattro Formaggi', description: 'Mozzarella, Gorgonzola, Parmesan und Pecorino', price: '8.00', category: 'Pizza', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 1,
      items: [
        { name: 'Margherita Classica', description: 'Die neapolitanische Tradition in einer Pizza', price: '5.00', category: 'Pizza', isAvailable: true },
        { name: 'Bufalina', description: 'Tomaten, Büffelmozzarella DOP, Basilikum', price: '8.00', category: 'Pizza', isAvailable: true },
        { name: 'Sorbillo Special', description: 'Tomaten, Büffelmozzarella, konfitierte Cherrytomaten und Rucola', price: '9.50', category: 'Spezialitäten', isAvailable: true },
        { name: 'Pizza Ripiena', description: 'Gefüllt mit Ricotta und Salami', price: '6.50', category: 'Pizza', isAvailable: true },
        { name: 'Arancino', description: 'Frittierter Reisball mit Ragù und Erbsen', price: '3.00', category: 'Street Food', isAvailable: true },
        { name: 'Crocchetta', description: 'Neapolitanische Kartoffelkrokette', price: '2.50', category: 'Street Food', isAvailable: true },
        { name: 'Frittatina', description: 'Frittierter Ofenpasta mit Béchamel', price: '2.50', category: 'Street Food', isAvailable: true },
        { name: 'Birra Artigianale', description: 'Lokales Craft-Bier, 50cl', price: '5.00', category: 'Getränke', isAvailable: true },
        { name: 'Limonata', description: 'Hausgemachte frische Limonade', price: '3.00', category: 'Getränke', isAvailable: true },
        { name: 'Tiramisu', description: 'Klassisches italienisches Dessert', price: '4.50', category: 'Desserts', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 2,
      items: [
        { name: 'Angioletto', description: 'Frittierter Pizzateig mit Tomaten und Parmesan', price: '5.00', category: 'Spezialitäten', isAvailable: true },
        { name: 'Pizza Fritta Completa', description: 'Ricotta, Salami, Provola, Pfeffer', price: '7.00', category: 'Spezialitäten', isAvailable: true },
        { name: 'Margherita', description: 'Klassische neapolitanische Margherita', price: '5.00', category: 'Pizza', isAvailable: true },
        { name: 'Diavola', description: 'Scharfe Salami und Mozzarella', price: '6.50', category: 'Pizza', isAvailable: true },
        { name: 'Parmigiana', description: 'Auberginen, Tomaten, Parmesan und Basilikum', price: '8.00', category: 'Hauptgerichte', isAvailable: true },
        { name: 'Spaghetti alle Vongole', description: 'Spaghetti mit echten Venusmuscheln', price: '12.00', category: 'Pasta', isAvailable: true },
        { name: 'Zeppole', description: 'Neapolitanische frittierte Salzteigbällchen', price: '3.00', category: 'Street Food', isAvailable: true },
        { name: 'Babà al Limoncello', description: 'Babà mit Limoncello-Creme', price: '4.00', category: 'Desserts', isAvailable: true },
        { name: 'Aperol Spritz', description: 'Klassischer italienischer Cocktail', price: '6.00', category: 'Getränke', isAvailable: true },
        { name: 'Mineralwasser', description: 'Still oder sprudelnd, 50cl', price: '1.50', category: 'Getränke', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 3,
      items: [
        { name: 'Pasta e Patate', description: 'Pasta mit Kartoffeln und schmelzendem Provola', price: '8.00', category: 'Pasta', isAvailable: true },
        { name: 'Pasta e Fagioli', description: 'Pasta mit Borlottibohnen', price: '7.50', category: 'Pasta', isAvailable: true },
        { name: 'Genovese', description: 'Pasta mit neapolitanisch geschmorten Zwiebeln', price: '9.00', category: 'Pasta', isAvailable: true },
        { name: 'Polpette al Sugo', description: 'Fleischbällchen in Tomatensoße', price: '10.00', category: 'Hauptgerichte', isAvailable: true },
        { name: 'Melanzane a Parmigiana', description: 'Überbackene Auberginen mit Tomaten und Parmesan', price: '8.00', category: 'Hauptgerichte', isAvailable: true },
        { name: 'Salsiccia e Friarielli', description: 'Wurst mit neapolitanischem Wildbrokkoli', price: '9.50', category: 'Hauptgerichte', isAvailable: true },
        { name: 'Peperoni Ripieni', description: 'Mit Fleisch und Eiern gefüllte Paprika', price: '8.50', category: 'Hauptgerichte', isAvailable: true },
        { name: 'Frittura di Paranza', description: 'Gemischte Frittierung von kleinem Fisch', price: '14.00', category: 'Hauptgerichte', isAvailable: true },
        { name: 'Polpo alla Luciana', description: 'In Tomaten und Oliven geschmorter Oktopus', price: '13.00', category: 'Hauptgerichte', isAvailable: true },
        { name: 'Torta Caprese', description: 'Typischer Schokoladenkuchen aus Capri', price: '4.50', category: 'Desserts', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 4,
      items: [
        { name: 'Antipasto di Mare', description: 'Gemischte Vorspeise mit Meeresfrüchten', price: '16.00', category: 'Vorspeisen', isAvailable: true },
        { name: 'Spaghetti alle Vongole Veraci', description: 'Mit Knoblauch, Öl, Petersilie und Chili', price: '14.00', category: 'Pasta', isAvailable: true },
        { name: 'Linguine allo Scoglio', description: 'Pasta mit Muscheln, Venusmuscheln, Garnelen und Tintenfisch', price: '16.00', category: 'Pasta', isAvailable: true },
        { name: 'Risotto ai Frutti di Mare', description: 'Risotto mit frischen Meeresfrüchten', price: '15.00', category: 'Pasta', isAvailable: true },
        { name: 'Branzino al Sale', description: 'Wolfsbarsch in Salzkruste gebacken', price: '22.00', category: 'Hauptgerichte', isAvailable: true },
        { name: 'Polpo Affogato', description: 'In Weißwein geschmorter Oktopus', price: '18.00', category: 'Hauptgerichte', isAvailable: true },
        { name: 'Filetto di Pesce Spada', description: 'Gegrillt mit Zitrone und Olivenöl', price: '20.00', category: 'Hauptgerichte', isAvailable: true },
        { name: 'Parmigiana di Melanzane', description: 'Klassische neapolitanische Auberginenauflaufs', price: '12.00', category: 'Hauptgerichte', isAvailable: true },
        { name: 'Insalata Caprese', description: 'Tomaten, Büffelmozzarella und Basilikum', price: '10.00', category: 'Vorspeisen', isAvailable: true },
        { name: 'Tiramisu', description: 'Klassisches Dessert mit Mascarpone und Kaffee', price: '6.00', category: 'Desserts', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 5,
      items: [
        { name: 'Margherita Storica', description: 'Das Originalrezept von 1738', price: '6.00', category: 'Pizza', isAvailable: true },
        { name: "Port'Alba Special", description: 'Tomaten, Mozzarella, Cherrytomaten und Rucola', price: '8.50', category: 'Pizza', isAvailable: true },
        { name: 'Pizza con Burrata', description: 'Tomaten, Mozzarella und frische Burrata', price: '9.00', category: 'Pizza', isAvailable: true },
        { name: 'Pizza Napoli', description: 'Tomaten, Mozzarella, Sardellen und Oregano', price: '7.50', category: 'Pizza', isAvailable: true },
        { name: 'Pizza Capricciosa', description: 'Schinken, Pilze, Artischocken und Oliven', price: '8.50', category: 'Pizza', isAvailable: true },
        { name: 'Pizza Quattro Stagioni', description: 'Schinken, Pilze, Artischocken und Oliven getrennt', price: '8.50', category: 'Pizza', isAvailable: true },
        { name: 'Montanara', description: 'Frittierter Pizzateig mit Tomaten, Mozzarella und Basilikum', price: '6.50', category: 'Spezialitäten', isAvailable: true },
        { name: 'Babà al Rum', description: 'Neapolitanischer Rumkuchen', price: '3.50', category: 'Desserts', isAvailable: true },
        { name: 'Limoncello', description: 'Hausgemachter Zitronenlikör', price: '4.00', category: 'Getränke', isAvailable: true },
        { name: 'Espresso Napoletano', description: 'Espresso nach neapolitanischer Art zubereitet', price: '1.50', category: 'Getränke', isAvailable: true },
      ],
    },
  ];

  let menuItemsCount = 0;
  for (const r of menuData) {
    const restaurant = restaurants[r.restaurantIdx];
    const items = r.items.map((i: any) => ({ ...i, restaurantId: restaurant.id }));
    await db.insert(schema.menuItems).values(items);
    menuItemsCount += items.length;
  }
  console.log(`🍕 ${menuItemsCount} Menü-Einträge erstellt`);

  // ─── USER ADDRESSES ───────────────────────────────────────
  const allCustomers = [...customerUsers];
  const addresses = await db.insert(schema.userAddresses).values([
    { userId: allCustomers[0].id, label: 'Zuhause', street: 'Via Toledo 42', city: 'Napoli', zipCode: '80132', isDefault: true },
    { userId: allCustomers[0].id, label: 'Büro', street: 'Via Chiaia 15', city: 'Napoli', zipCode: '80121', isDefault: false },
    { userId: allCustomers[1].id, label: 'Zuhause', street: 'Corso Umberto I 88', city: 'Napoli', zipCode: '80138', isDefault: true },
    { userId: allCustomers[2].id, label: 'Zuhause', street: 'Piazza Dante 5', city: 'Napoli', zipCode: '80135', isDefault: true },
    { userId: allCustomers[3].id, label: 'Zuhause', street: 'Via dei Tribunali 120', city: 'Napoli', zipCode: '80138', isDefault: true },
    { userId: allCustomers[3].id, label: 'Eltern', street: 'Via Materdei 10', city: 'Napoli', zipCode: '80136', isDefault: false },
    { userId: allCustomers[4].id, label: 'Zuhause', street: "Via Port'Alba 22", city: 'Napoli', zipCode: '80134', isDefault: true },
  ]).returning();
  console.log(`📍 ${addresses.length} Adressen erstellt`);

  // ─── DELIVERY AREAS ─────────────────────────────────────────
  const naplesZips = ['80121','80122','80123','80124','80125','80126','80127','80128','80129','80131','80132','80133','80134','80135','80136','80137','80138','80139','80141','80142','80143','80144','80145','80146','80147'];
  const areaData: { restaurantId: number; zipCode: string }[] = [];
  for (const r of restaurants) {
    for (const zip of naplesZips) {
      areaData.push({ restaurantId: r.id, zipCode: zip });
    }
  }
  await db.insert(schema.deliveryAreas).values(areaData);
  console.log(`🚚 ${areaData.length} Liefergebiete erstellt`);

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
      deliveryAddress: `${customer.name}, Via Toledo ${10 + i}, 801${(i % 9) + 21} Napoli`,
      shippingFee: (i % 3 === 0 ? '2.50' : '0.00'),
      userPhone: customer.phone,
      estimatedDelivery: new Date(Date.now() - (i * 86400000)),
    });
  }

  const createdOrders = await db.insert(schema.orders).values(ordersData).returning();
  console.log(`📦 ${createdOrders.length} Bestellungen erstellt`);

  // ─── ORDER ITEMS ────────────────────────────────────────────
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
    'Die Pizza kam heiß und aromatisch an! Absolut empfehlenswert.',
    'Pünktliche Lieferung und hochwertiges Essen. Komme sicher wieder.',
    'Hervorragender Service, die beste Pizza von Neapel nach Hause.',
    'Das Personal ist super freundlich und das Essen phänomenal.',
    'Kann ich nur empfehlen für einen Abend mit Freunden.',
    'Ehrliche Preise und große Portionen. Top Preis-Leistung.',
    'Die echte neapolitanische Küche direkt nach Hause geliefert.',
    'Bestelle seit Monaten und wurde noch nie enttäuscht.',
    'Der Babà ist göttlich, muss man unbedingt probieren.',
    'Blitzschnelle Lieferung und perfekt al dente Pasta. Glückwunsch!',
  ];

  const deliverableOrders = createdOrders.filter(o => o.status === 'delivered');
  for (let i = 0; i < Math.min(10, deliverableOrders.length); i++) {
    const order = deliverableOrders[i];
    reviewData.push({
      orderId: order.id,
      userId: order.userId!,
      restaurantId: order.restaurantId!,
      rating: 3 + (i % 3),
      comment: reviewComments[i % reviewComments.length],
    });
  }
  if (reviewData.length > 0) {
    await db.insert(schema.reviews).values(reviewData);
    console.log(`⭐ ${reviewData.length} Bewertungen erstellt`);
  }

  // ─── COUPONS ────────────────────────────────────────────────
  const coupons = await db.insert(schema.coupons).values([
    { code: 'BENVENUTO20', discountPercent: 20, validUntil: new Date(Date.now() + 90 * 86400000), maxUsage: 100, active: true },
    { code: 'NAPOLI15', discountPercent: 15, validUntil: new Date(Date.now() + 60 * 86400000), maxUsage: 200, active: true },
    { code: 'AMICI10', discountPercent: 10, validUntil: new Date(Date.now() + 180 * 86400000), maxUsage: 500, active: true },
    { code: 'FLASH25NA', discountPercent: 25, validUntil: new Date(Date.now() + 7 * 86400000), maxUsage: 50, active: true },
  ]).returning();
  console.log(`🎟️  ${coupons.length} Coupons erstellt`);

  // ─── FAVORITES ─────────────────────────────────────────────
  const favoritesData: (typeof schema.favorites.$inferInsert)[] = [];
  for (let i = 0; i < allCustomers.length; i++) {
    const customer = allCustomers[i];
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
    { type: 'restaurant_registered', title: 'Neues Restaurant registriert', message: "L'Antica Pizzeria da Michele hat sich registriert und wartet auf Freigabe.", read: false, data: { restaurantId: restaurants[0].id } },
    { type: 'restaurant_registered', title: 'Neues Restaurant registriert', message: 'Sorbillo hat sich registriert und wartet auf Freigabe.', read: true, data: { restaurantId: restaurants[1].id } },
    { type: 'order_placed', title: 'Neue Bestellung eingegangen', message: 'Eine neue Bestellung über 24,50 € ist eingegangen.', read: false, data: { orderId: createdOrders[0].id } },
    { type: 'order_placed', title: 'Neue Bestellung eingegangen', message: 'Eine neue Bestellung über 37,75 € ist eingegangen.', read: false, data: { orderId: createdOrders[1].id } },
    { type: 'review_received', title: 'Neue Bewertung erhalten', message: 'Ein Kunde hat Ihr Restaurant mit 5 Sternen bewertet.', read: false, data: { restaurantId: restaurants[0].id } },
  ]);
  console.log(`🔔 5 Benachrichtigungen erstellt`);

  console.log('\n✅ Neapel Seed abgeschlossen!');
  await client.end();
}

main().catch((err) => {
  console.error('❌ Seed fehlgeschlagen:', err);
  process.exit(1);
});
