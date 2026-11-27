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
  allowedApis?: string[];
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

export interface SavedVideoDocument {
  _id?: ObjectId | string;
  id?: string;
  userId: string;
  videoId: string;
  title: string;
  channelTitle: string;
  channelName?: string;
  thumbnail: string;
  views: number;
  vph: number;
  outlierScore: number;
  publishedAt: string;
  url: string;
  duration?: string;
  likes?: number;
  comments?: number;
  category?: string;
  isShort?: boolean;
  createdAt: Date | string;
  updatedAt?: Date | string;
}

let _savedVideosIndexesInitialized = false;

export async function getSavedVideosCollection(): Promise<Collection<SavedVideoDocument>> {
  const db = await getDatabase();
  const collection = db.collection<SavedVideoDocument>('saved_videos');

  // Ensure unique index for (userId, videoId) and index for createdAt
  if (!_savedVideosIndexesInitialized) {
    try {
      await collection.createIndex({ userId: 1, videoId: 1 }, { unique: true });
      await collection.createIndex({ userId: 1, createdAt: -1 });
      _savedVideosIndexesInitialized = true;
    } catch {
      _savedVideosIndexesInitialized = true;
    }
  }

  return collection;
}

export type ApiKeyType = 'SHARED' | 'DEDICATED';

export interface ApiIntegrationDocument {
  _id?: ObjectId | string | any;
  id?: string;
  name?: string; // Free-form name from admin, e.g. "My YouTube API", "Gemini Pro", "General Key"
  label?: string; // Legacy/human-readable label
  provider?: string; // Legacy provider slug
  apiKey: string;
  keyType?: ApiKeyType;
  maxUsers?: number;
  isActive?: boolean;
  quotaNote?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export type ApiKeyPoolDocument = ApiIntegrationDocument;
export type ApiIntegration = ApiIntegrationDocument;

export interface UserApiAssignmentDocument {
  _id?: ObjectId | string | any;
  id?: string;
  userId: string;
  apiIntegrationId?: string;
  apiKeyId?: string;
  name?: string;
  provider?: string;
  apiIntegration?: ApiIntegrationDocument;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export type UserApiAccessDocument = UserApiAssignmentDocument;
export type UserApiAccess = UserApiAssignmentDocument;

export async function getApiIntegrationsCollection(): Promise<Collection<ApiIntegrationDocument>> {
  const db = await getDatabase();
  return db.collection<ApiIntegrationDocument>('api_integrations');
}

export const getApiKeyPoolCollection = getApiIntegrationsCollection;

export async function getUserApiAssignmentsCollection(): Promise<Collection<UserApiAssignmentDocument>> {
  const db = await getDatabase();
  return db.collection<UserApiAssignmentDocument>('user_api_assignments');
}

export async function getUserApiAccessCollection(): Promise<Collection<UserApiAccessDocument>> {
  const db = await getDatabase();
  return db.collection<UserApiAccessDocument>('user_api_access');
}
