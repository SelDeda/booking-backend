import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // --- Categories (минимум 3) ---
  const categoriesData = [
    { name: 'Квартиры', icon: '🏢', slug: 'apartments' },
    { name: 'Дома', icon: '🏡', slug: 'houses' },
    { name: 'Коворкинги', icon: '💼', slug: 'coworking' },
  ];
  const categories = [];
  for (const c of categoriesData) {
    categories.push(
      await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c }),
    );
  }

  // --- Amenities (минимум 3) ---
  const amenitiesData = [
    { name: 'Wi-Fi', icon: '📶' },
    { name: 'Парковка', icon: '🚗' },
    { name: 'Кондиционер', icon: '❄️' },
  ];
  const amenities = [];
  for (const a of amenitiesData) {
    amenities.push(
      await prisma.amenity.upsert({ where: { name: a.name }, update: {}, create: a }),
    );
  }

  // --- Admin user ---
  const adminPassword = await bcrypt.hash('admin12345', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@booking.app' },
    update: {},
    create: { email: 'admin@booking.app', password: adminPassword, name: 'Admin', role: 'ADMIN' },
  });

  // --- Owner user (для листингов) ---
  const ownerPassword = await bcrypt.hash('owner12345', 10);
  const owner = await prisma.user.upsert({
    where: { email: 'owner@booking.app' },
    update: {},
    create: { email: 'owner@booking.app', password: ownerPassword, name: 'Demo Owner', role: 'OWNER' },
  });

  // --- Regular demo user ---
  const userPassword = await bcrypt.hash('user12345', 10);
  await prisma.user.upsert({
    where: { email: 'user@booking.app' },
    update: {},
    create: { email: 'user@booking.app', password: userPassword, name: 'Demo User', role: 'USER' },
  });

  // --- Listings (минимум 3), привязаны к owner ---
  const existingListings = await prisma.listing.count();
  if (existingListings === 0) {
    for (let i = 0; i < 3; i++) {
      const listing = await prisma.listing.create({
        data: {
          title: faker.commerce.productName(),
          description: faker.lorem.paragraph(),
          price: faker.number.float({ min: 1500, max: 9000, fractionDigits: 2 }),
          ownerId: owner.id,
          categoryId: categories[i % categories.length].id,
          amenities: {
            create: amenities.slice(0, 2).map((a) => ({ amenityId: a.id })),
          },
        },
      });
      console.log(`  → Listing created: ${listing.title}`);
    }
  }

  console.log('✅ Seed complete.');
  console.log('   admin@booking.app / admin12345 (ADMIN)');
  console.log('   owner@booking.app / owner12345 (OWNER)');
  console.log('   user@booking.app  / user12345  (USER)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
