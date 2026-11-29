import { getDb } from './server/db.ts';
import { videoInvitePricing } from './drizzle/schema.ts';

async function seedPricing() {
  const db = await getDb();
  if (!db) {
    console.error('Database not available');
    process.exit(1);
  }

  try {
    // Insert pricing tiers
    await db.insert(videoInvitePricing).values([
      {
        durationMinutes: 15,
        priceUSD: 299,
        pointsCost: 50,
        description: '15 minute video call',
        isActive: true,
      },
      {
        durationMinutes: 30,
        priceUSD: 499,
        pointsCost: 100,
        description: '30 minute video call',
        isActive: true,
      },
      {
        durationMinutes: 60,
        priceUSD: 799,
        pointsCost: 150,
        description: '60 minute video call',
        isActive: true,
      },
    ]);

    console.log('✅ Video invite pricing tiers seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding pricing:', error);
    process.exit(1);
  }
}

seedPricing();
