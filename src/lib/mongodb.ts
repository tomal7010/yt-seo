import { MongoClient, type Db, type Collection, type ObjectId } from 'mongodb';

export interface TokenDocument {
  _id?: ObjectId | string | unknown;
  token: string;
  userName?: string;
  user?: string;
  plan?: string;
  durationDays?: number;
  active: boolean;
  createdAt?: Date | string;
  expiresAt: Date | string;
  notes?: string;
}

export interface PlanDocument {
  _id?: ObjectId | string;
  id: string;
  name: string;
  badge: string;
  priceBDT: string;
  priceUSD: string;
  period: string;
  days: number;
  order: number;
  features: string[];
  popular: boolean;
  active: boolean;
  contactUrl?: string;
  ctaLink?: string;
  telegramUrl?: string;
  telegramUsername?: string;
  buttonText?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface SubscriptionCtaConfigDocument {
  _id?: ObjectId | string;
  key?: string;
  buttonText: string;
  badgeText: string;
  subText?: string;
  ctaLink?: string;
  whatsappNumber: string;
  whatsappUrl?: string;
  telegramUsername: string;
  telegramUrl?: string;
  bkashNumber: string;
  paymentInstructions?: string;
  modalDescription?: string;
  cardButtonText?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env');
  }

  if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      });
      global._mongoClientPromise = client.connect();
    }
    return global._mongoClientPromise;
  }

  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    global._mongoClientPromise = client.connect();
  }
  return global._mongoClientPromise;
}

export async function getDatabase(): Promise<Db> {
  const client = await getClientPromise();
  const dbName = process.env.MONGODB_DB_NAME || 'yt_seo';
  return client.db(dbName);
}

export async function getTokensCollection(): Promise<Collection<TokenDocument>> {
  const db = await getDatabase();
  return db.collection<TokenDocument>('tokens');
}

export async function getPlansCollection(): Promise<Collection<PlanDocument>> {
  const db = await getDatabase();
  return db.collection<PlanDocument>('plans');
}

export async function getSettingsCollection(): Promise<Collection<SubscriptionCtaConfigDocument>> {
  const db = await getDatabase();
  return db.collection<SubscriptionCtaConfigDocument>('settings');
}
