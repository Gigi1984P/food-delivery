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

  console.log('🍕 Starte Neapel Seed...\n');

  // ─── USERS (Kunden) ─────────────────────────────────────────
  const customerUsers = await db.insert(schema.users).values([
    { email: 'demo-marco-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Marco Rossi', phone: '338-1234567', role: 'customer' },
    { email: 'demo-giulia-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Giulia Bianchi', phone: '339-2345678', role: 'customer' },
    { email: 'demo-luca-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Luca Verdi', phone: '340-3456789', role: 'customer' },
    { email: 'demo-anna-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Anna Esposito', phone: '341-4567890', role: 'customer' },
    { email: 'demo-francesco-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Francesco Romano', phone: '342-5678901', role: 'customer' },
  ]).returning();
  console.log(`👥 ${customerUsers.length} Clienti creati`);

  // ─── ADMIN ──────────────────────────────────────────────────
  const adminUser = await db.insert(schema.users).values([
    { email: 'admin-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Admin Napoli', phone: '081-123456', role: 'admin' },
  ]).returning();
  console.log(`🔧 1 Admin creato`);

  // ─── RESTAURANT OWNERS ─────────────────────────────────────
  const restaurantOwners = await db.insert(schema.users).values([
    { email: 'owner-michele-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Antonio Michele', phone: '081-987654', role: 'restaurant' },
    { email: 'owner-sorbillo-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Gino Sorbillo', phone: '081-876543', role: 'restaurant' },
    { email: 'owner-starita-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Antonio Starita', phone: '081-765432', role: 'restaurant' },
    { email: 'owner-nennella-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Carmine Nennella', phone: '081-654321', role: 'restaurant' },
    { email: 'owner-bellini-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: 'Roberto Bellini', phone: '081-543210', role: 'restaurant' },
    { email: 'owner-portalba-napoli@fooddelivery.test', passwordHash: DEMO_PASSWORD_HASH, name: "Maria Port'Alba", phone: '081-432109', role: 'restaurant' },
  ]).returning();
  console.log(`🏪 ${restaurantOwners.length} Proprietari creati`);

  // ─── RESTAURANTS ────────────────────────────────────────────
  const restaurants = await db.insert(schema.restaurants).values([
    {
      name: "L'Antica Pizzeria da Michele",
      description: 'La vera pizza napoletana dal 1870. Impasto soffice, ingredienti freschi, forno a legna.',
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
      description: 'Pizzeria storica nel cuore del centro storico. Pizza alta e soffice, condimenti genuini.',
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
      description: 'Famosa pizzeria napoletana conforno a legna. Specialità: Pizza fritta e Angioletto.',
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
      description: 'Trattoria tradizionale nel centro storico. Cucina casalinga napoletana a prezzi onesti.',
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
      description: 'Osteria elegante vicino al Teatro Bellini. Specialità di mare e tradizione napoletana.',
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
      description: 'La più antica pizzeria di Napoli, attiva dal 1738. Storia e tradizione in ogni morso.',
      address: 'Via Port\'Alba 18, 80134 Napoli',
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
  console.log(`🏪 ${restaurants.length} Ristoranti creati`);

  // ─── MENU ITEMS ─────────────────────────────────────────────
  const menuData = [
    {
      restaurantIdx: 0,
      items: [
        { name: 'Margherita', description: 'Pomodoro San Marzano, mozzarella di bufala, basilico fresco', price: '5.50', category: 'Pizza', isAvailable: true },
        { name: 'Marinara', description: 'Pomodoro, aglio, origano, olio extravergine', price: '4.50', category: 'Pizza', isAvailable: true },
        { name: 'Pizza Fritta', description: 'Pasta di pizza fritta con ricotta, salame e pepe', price: '6.00', category: 'Specialità', isAvailable: true },
        { name: 'Calzone', description: 'Ripieno di ricotta, salame e mozzarella', price: '7.00', category: 'Pizza', isAvailable: true },
        { name: 'Patatine Fritte', description: 'Patate fresche fritte croccanti', price: '3.50', category: 'Contorni', isAvailable: true },
        { name: 'Coca-Cola', description: 'Lattina 33cl', price: '2.50', category: 'Bevande', isAvailable: true },
        { name: 'Birra Peroni', description: 'Birra chiara italiana, 33cl', price: '3.50', category: 'Bevande', isAvailable: true },
        { name: 'Sfogliatella', description: 'Dolce tipico napoletano a forma di chiocciola', price: '3.00', category: 'Dolci', isAvailable: true },
        { name: 'Babà', description: 'Dolce napoletano al rum', price: '3.50', category: 'Dolci', isAvailable: true },
        { name: 'Quattro Formaggi', description: 'Mozzarella, gorgonzola, parmigiano e pecorino', price: '8.00', category: 'Pizza', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 1,
      items: [
        { name: 'Margherita Classica', description: 'La tradizione napoletana in una pizza', price: '5.00', category: 'Pizza', isAvailable: true },
        { name: 'Bufalina', description: 'Pomodoro, bufala DOP, basilico', price: '8.00', category: 'Pizza', isAvailable: true },
        { name: 'Sorbillo Special', description: 'Pomodoro, bufala, pomodorini confit e rucola', price: '9.50', category: 'Specialità', isAvailable: true },
        { name: 'Pizza Ripiena', description: 'Ripieno di ricotta e salame', price: '6.50', category: 'Pizza', isAvailable: true },
        { name: 'Arancino', description: 'Palla di riso fritta con ragù e piselli', price: '3.00', category: 'Street Food', isAvailable: true },
        { name: 'Crocchetta', description: 'Crocchetta di patate napoletana', price: '2.50', category: 'Street Food', isAvailable: true },
        { name: 'Frittatina', description: 'Pasta al forno fritta con besciamella', price: '2.50', category: 'Street Food', isAvailable: true },
        { name: 'Birra Artigianale', description: 'Birra artigianale locale, 50cl', price: '5.00', category: 'Bevande', isAvailable: true },
        { name: 'Limonata', description: 'Limonata fresca fatta in casa', price: '3.00', category: 'Bevande', isAvailable: true },
        { name: 'Tiramisu', description: 'Classico dessert italiano', price: '4.50', category: 'Dolci', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 2,
      items: [
        { name: 'Angioletto', description: 'Pizza fritta con pomodoro e parmigiano', price: '5.00', category: 'Specialità', isAvailable: true },
        { name: 'Pizza Fritta Completa', description: 'Ricotta, salame, provola, pepe', price: '7.00', category: 'Specialità', isAvailable: true },
        { name: 'Margherita', description: 'Classica margherita napoletana', price: '5.00', category: 'Pizza', isAvailable: true },
        { name: 'Diavola', description: 'Salame piccante e mozzarella', price: '6.50', category: 'Pizza', isAvailable: true },
        { name: 'Parmigiana', description: 'Melanzane, pomodoro, parmigiano e basilico', price: '8.00', category: 'Secondi', isAvailable: true },
        { name: 'Spaghetti alle Vongole', description: 'Spaghetti con vongole veraci', price: '12.00', category: 'Primi', isAvailable: true },
        { name: 'Zeppole', description: 'Frittelle di pasta salata napoletana', price: '3.00', category: 'Street Food', isAvailable: true },
        { name: 'Babà al Limoncello', description: 'Babà con crema al limoncello', price: '4.00', category: 'Dolci', isAvailable: true },
        { name: 'Aperol Spritz', description: 'Cocktail italiano classico', price: '6.00', category: 'Bevande', isAvailable: true },
        { name: 'Acqua Minerale', description: 'Naturale o frizzante, 50cl', price: '1.50', category: 'Bevande', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 3,
      items: [
        { name: 'Pasta e Patate', description: 'Pasta con patate e provola filante', price: '8.00', category: 'Primi', isAvailable: true },
        { name: 'Pasta e Fagioli', description: 'Pasta con fagioli borlotti', price: '7.50', category: 'Primi', isAvailable: true },
        { name: 'Genovese', description: 'Pasta con cipolle stufate alla napoletana', price: '9.00', category: 'Primi', isAvailable: true },
        { name: 'Polpette al Sugo', description: 'Polpette di carne nel sugo di pomodoro', price: '10.00', category: 'Secondi', isAvailable: true },
        { name: 'Melanzane a Parmigiana', description: 'Melanzane gratinate con pomodoro e parmigiano', price: '8.00', category: 'Secondi', isAvailable: true },
        { name: 'Salsiccia e Friarielli', description: 'Salsiccia con broccoli napoletani', price: '9.50', category: 'Secondi', isAvailable: true },
        { name: 'Peperoni Ripieni', description: 'Peperoni ripieni di carne e uova', price: '8.50', category: 'Secondi', isAvailable: true },
        { name: 'Frittura di Paranza', description: 'Frittura mista di pesce', price: '14.00', category: 'Secondi', isAvailable: true },
        { name: 'Polpo alla Luciana', description: 'Polpo stufato con pomodoro e olive', price: '13.00', category: 'Secondi', isAvailable: true },
        { name: 'Torta Caprese', description: 'Torta al cioccolato tipica di Capri', price: '4.50', category: 'Dolci', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 4,
      items: [
        { name: 'Antipasto di Mare', description: 'Antipasto misto con frutti di mare', price: '16.00', category: 'Antipasti', isAvailable: true },
        { name: 'Spaghetti alle Vongole Veraci', description: 'Con aglio, olio, prezzemolo e peperoncino', price: '14.00', category: 'Primi', isAvailable: true },
        { name: 'Linguine allo Scoglio', description: 'Pasta con cozze, vongole, gamberi e calamari', price: '16.00', category: 'Primi', isAvailable: true },
        { name: 'Risotto ai Frutti di Mare', description: 'Risotto con frutti di mare freschi', price: '15.00', category: 'Primi', isAvailable: true },
        { name: 'Branzino al Sale', description: 'Branzino cotto in crosta di sale', price: '22.00', category: 'Secondi', isAvailable: true },
        { name: 'Polpo Affogato', description: 'Polpo affogato nel vino bianco', price: '18.00', category: 'Secondi', isAvailable: true },
        { name: 'Filetto di Pesce Spada', description: 'Grigliato con limone e olio', price: '20.00', category: 'Secondi', isAvailable: true },
        { name: 'Parmigiana di Melanzane', description: 'Classica parmigiana napoletana', price: '12.00', category: 'Secondi', isAvailable: true },
        { name: 'Insalata Caprese', description: 'Pomodoro, mozzarella di bufala e basilico', price: '10.00', category: 'Antipasti', isAvailable: true },
        { name: 'Tiramisu', description: 'Dolce classico con mascarpone e caffè', price: '6.00', category: 'Dolci', isAvailable: true },
      ],
    },
    {
      restaurantIdx: 5,
      items: [
        { name: 'Margherita Storica', description: 'La ricetta originale dal 1738', price: '6.00', category: 'Pizza', isAvailable: true },
        { name: 'Port\'Alba Special', description: 'Pomodoro, mozzarella, pomodorini e rucola', price: '8.50', category: 'Pizza', isAvailable: true },
        { name: 'Pizza con Burrata', description: 'Pomodoro, mozzarella e burrata fresca', price: '9.00', category: 'Pizza', isAvailable: true },
        { name: 'Pizza Napoli', description: 'Pomodoro, mozzarella, alici e origano', price: '7.50', category: 'Pizza', isAvailable: true },
        { name: 'Pizza Capricciosa', description: 'Prosciutto, funghi, carciofi e olive', price: '8.50', category: 'Pizza', isAvailable: true },
        { name: 'Pizza Quattro Stagioni', description: 'Prosciutto, funghi, carciofi e olive separate', price: '8.50', category: 'Pizza', isAvailable: true },
        { name: 'Montanara', description: 'Pizza fritta con pomodoro, mozzarella e basilico', price: '6.50', category: 'Specialità', isAvailable: true },
        { name: 'Babà al Rum', description: 'Dolce napoletano bagnato al rum', price: '3.50', category: 'Dolci', isAvailable: true },
        { name: 'Limoncello', description: 'Liquore al limone fatto in casa', price: '4.00', category: 'Bevande', isAvailable: true },
        { name: 'Espresso Napoletano', description: 'Caffè espresso preparato alla napoletana', price: '1.50', category: 'Bevande', isAvailable: true },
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
  console.log(`🍕 ${menuItemsCount} Voci di menu create`);

  // ─── USER ADDRESSES ───────────────────────────────────────
  const allCustomers = [...customerUsers];
  const addresses = await db.insert(schema.userAddresses).values([
    { userId: allCustomers[0].id, label: 'Casa', street: 'Via Toledo 42', city: 'Napoli', zipCode: '80132', isDefault: true },
    { userId: allCustomers[0].id, label: 'Ufficio', street: 'Via Chiaia 15', city: 'Napoli', zipCode: '80121', isDefault: false },
    { userId: allCustomers[1].id, label: 'Casa', street: 'Corso Umberto I 88', city: 'Napoli', zipCode: '80138', isDefault: true },
    { userId: allCustomers[2].id, label: 'Casa', street: 'Piazza Dante 5', city: 'Napoli', zipCode: '80135', isDefault: true },
    { userId: allCustomers[3].id, label: 'Casa', street: 'Via dei Tribunali 120', city: 'Napoli', zipCode: '80138', isDefault: true },
    { userId: allCustomers[3].id, label: 'Genitori', street: 'Via Materdei 10', city: 'Napoli', zipCode: '80136', isDefault: false },
    { userId: allCustomers[4].id, label: 'Casa', street: 'Via Port\'Alba 22', city: 'Napoli', zipCode: '80134', isDefault: true },
  ]).returning();
  console.log(`📍 ${addresses.length} Indirizzi creati`);

  // ─── DELIVERY AREAS ─────────────────────────────────────────
  const naplesZips = ['80121','80122','80123','80124','80125','80126','80127','80128','80129','80131','80132','80133','80134','80135','80136','80137','80138','80139','80141','80142','80143','80144','80145','80146','80147'];
  const areaData: { restaurantId: number; zipCode: string }[] = [];
  for (const r of restaurants) {
    // Jede PLZ als Liefergebiet
    for (const zip of naplesZips) {
      areaData.push({ restaurantId: r.id, zipCode: zip });
    }
  }
  await db.insert(schema.deliveryAreas).values(areaData);
  console.log(`🚚 ${areaData.length} Zone di consegna create`);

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
  console.log(`📦 ${createdOrders.length} Ordini creati`);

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
  console.log(`🛒 ${finalOrderItems.length} Posizioni ordine create`);

  // ─── REVIEWS ────────────────────────────────────────────────
  const reviewData: (typeof schema.reviews.$inferInsert)[] = [];
  const reviewComments = [
    'La pizza arrivata bollente e saporita! Assolutamente da provare.',
    'Consegna puntuale e cibo di qualità. Tornerò sicuramente.',
    'Servizio eccellente, la migliore pizza di Napoli a casa.',
    'Il personale è gentilissimo e il cibo è fantastico.',
    'Consigliatissimo per una cena a casa con amici.',
    'Prezzi onesti e porzioni abbondanti. Ottimo rapporto qualità-prezzo.',
    'La vera cucina napoletana consegnata a domicilio.',
    'Ordino da mesi e non sono mai stato deluso.',
    'Il babà è divino, da provare assolutamente.',
    'Consegna velocissima e pasta al dente. Complimenti!',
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
    console.log(`⭐ ${reviewData.length} Recensioni create`);
  }

  // ─── COUPONS ────────────────────────────────────────────────
  const coupons = await db.insert(schema.coupons).values([
    { code: 'BENVENUTO20', discountPercent: 20, validUntil: new Date(Date.now() + 90 * 86400000), maxUsage: 100, active: true },
    { code: 'NAPOLI15', discountPercent: 15, validUntil: new Date(Date.now() + 60 * 86400000), maxUsage: 200, active: true },
    { code: 'AMICI10', discountPercent: 10, validUntil: new Date(Date.now() + 180 * 86400000), maxUsage: 500, active: true },
    { code: 'FLASH25NA', discountPercent: 25, validUntil: new Date(Date.now() + 7 * 86400000), maxUsage: 50, active: true },
  ]).returning();
  console.log(`🎟️  ${coupons.length} Coupon creati`);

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
  console.log(`❤️  ${favoritesData.length} Preferiti creati`);

  // ─── NOTIFICATIONS ─────────────────────────────────────────
  await db.insert(schema.notifications).values([
    { type: 'restaurant_registered', title: 'Nuovo ristorante registrato', message: "L'Antica Pizzeria da Michele si è registrato e attende l'approvazione.", read: false, data: { restaurantId: restaurants[0].id } },
    { type: 'restaurant_registered', title: 'Nuovo ristorante registrato', message: 'Sorbillo si è registrato e attende l\'approvazione.', read: true, data: { restaurantId: restaurants[1].id } },
    { type: 'order_placed', title: 'Nuovo ordine ricevuto', message: 'È stato ricevuto un nuovo ordine di 24,50 €.', read: false, data: { orderId: createdOrders[0].id } },
    { type: 'order_placed', title: 'Nuovo ordine ricevuto', message: 'È stato ricevuto un nuovo ordine di 37,75 €.', read: false, data: { orderId: createdOrders[1].id } },
    { type: 'review_received', title: 'Nuova recensione ricevuta', message: 'Un cliente ha valutato il tuo ristorante con 5 stelle.', read: false, data: { restaurantId: restaurants[0].id } },
  ]);
  console.log(`🔔 5 Notifiche create`);

  console.log('\n✅ Seed Napoli completato!');
  await client.end();
}

main().catch((err) => {
  console.error('❌ Seed fallito:', err);
  process.exit(1);
});
