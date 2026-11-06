import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env');
}
const MONGODB_URI: string = uri;

interface TokenDoc {
  token: string;
  userName: string;
  plan: string;
  durationDays: number;
  active: boolean;
  createdAt: Date;
  expiresAt: Date;
}

async function seedTokens() {
  console.log('Connecting to MongoDB Atlas at:', MONGODB_URI.replace(/:([^:@]+)@/, ':****@'));
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✅ Connected successfully to MongoDB Atlas!');

    const db = client.db('yt_seo');
    const collection = db.collection<TokenDoc>('tokens');

    // 1. Create TTL & Unique Indexes
    console.log('Creating indexes on "tokens" collection...');
    await collection.createIndex({ token: 1 }, { unique: true });
    await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    console.log('✅ Indexes created (token: unique, expiresAt: TTL with expireAfterSeconds: 0)');

    const now = new Date();

    const seedTokensData: TokenDoc[] = [
      {
        token: 'PRO-7DAYS-2026',
        userName: 'Pro Creator (7 Days)',
        plan: '7 Days',
        durationDays: 7,
        active: true,
        createdAt: now,
        expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
      },
      {
        token: 'VIP-30DAYS-2026',
        userName: 'VIP Creator (30 Days)',
        plan: '30 Days',
        durationDays: 30,
        active: true,
        createdAt: now,
        expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      },
      {
        token: 'ADMIN-365DAYS-2026',
        userName: 'Admin User (365 Days)',
        plan: '365 Days',
        durationDays: 365,
        active: true,
        createdAt: now,
        expiresAt: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
      },
    ];

    console.log('\nInserting / Upserting initial tokens...');
    for (const t of seedTokensData) {
      await collection.updateOne(
        { token: t.token },
        { $set: t },
        { upsert: true }
      );
      console.log(`  ✓ Token: [${t.token}] | Plan: ${t.plan} | Expires: ${t.expiresAt.toISOString()}`);
    }

    // 2. Verify all tokens currently in MongoDB
    console.log('\nVerifying documents currently stored in MongoDB Atlas "yt_seo.tokens":');
    const allTokens = await collection.find({}).toArray();
    console.log(`Found ${allTokens.length} total document(s):`);
    for (const doc of allTokens) {
      const daysLeft = Math.max(0, Math.ceil((new Date(doc.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
      console.log(`  • Token: "${doc.token}" | User: "${doc.userName}" | Plan: "${doc.plan}" | Active: ${doc.active} | Days Remaining: ${daysLeft}d | Expires: ${new Date(doc.expiresAt).toISOString()}`);
    }

    console.log('\n✅ Database seeding and verification completed successfully!');
  } finally {
    await client.close();
  }
}

seedTokens().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
