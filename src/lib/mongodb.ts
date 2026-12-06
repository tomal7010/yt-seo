import { MongoClient, type Db, type Collection, type ObjectId } from 'mongodb';

export interface TokenDocument {
  _id?: ObjectId | string | unknown;
  token: string;
  tokenHash?: string;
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
  // eslint-disable-next-line no-var
  var _mongoIndexesPromise: Promise<void> | undefined;
}

const globalForMongo = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
  _mongoIndexesPromise?: Promise<void>;
};

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env');
  }

  if (!globalForMongo._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    globalForMongo._mongoClientPromise = client.connect().catch((err) => {
      globalForMongo._mongoClientPromise = undefined;
      throw err;
    });
  }

  return globalForMongo._mongoClientPromise;
}

function ensureCoreIndexesOnce(db: Db): Promise<void> {
  if (!globalForMongo._mongoIndexesPromise) {
    globalForMongo._mongoIndexesPromise = Promise.allSettled([
      db.collection('tokens').createIndex({ token: 1 }, { unique: true }),
      db.collection('tokens').createIndex({ tokenHash: 1 }),
      db.collection('tokens').createIndex({ active: 1 }),
      db.collection('user_api_access').createIndex({ userId: 1 }),
      db.collection('user_api_assignments').createIndex({ userId: 1 }),
      db.collection('api_integrations').createIndex({ isActive: 1 }),
      db.collection('api_integrations').createIndex({ id: 1 }),
      db.collection('api_integrations').createIndex({ provider: 1 }),
      db.collection('settings').createIndex({ key: 1 }),
      db.collection('plans').createIndex({ active: 1, order: 1, days: 1 }),
      db.collection('saved_videos').createIndex({ userId: 1, videoId: 1 }, { unique: true }),
      db.collection('saved_videos').createIndex({ userId: 1, createdAt: -1 }),
      db.collection('movies').createIndex({ isActive: 1, createdAt: -1 }),
      db.collection('ads').createIndex({ isActive: 1, createdAt: -1 }),
    ]).then(() => undefined);
  }
  return globalForMongo._mongoIndexesPromise;
}

export async function getDatabase(): Promise<Db> {
  const client = await getClientPromise();
  const dbName = process.env.MONGODB_DB_NAME || 'yt_seo';
  const db = client.db(dbName);
  // Warm indexes once per serverless container without blocking the hot path
  void ensureCoreIndexesOnce(db);
  return db;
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

export async function getSavedVideosCollection(): Promise<Collection<SavedVideoDocument>> {
  const db = await getDatabase();
  const collection = db.collection<SavedVideoDocument>('saved_videos');
  await ensureCoreIndexesOnce(db);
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

export interface MovieDocument {
  _id?: ObjectId | string;
  id?: string;
  title: string;
  posterUrl?: string;
  categories?: string[] | string;
  category?: string;
  languages?: string[] | string;
  language?: string;
  genres?: string[] | string;
  genre?: string;
  releaseYear?: string | number;
  description?: string;
  embedUrl?: string;
  downloadUrl?: string;
  isActive?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export async function getMoviesCollection(): Promise<Collection<MovieDocument>> {
  const db = await getDatabase();
  return db.collection<MovieDocument>('movies');
}

export interface AdDocument {
  _id?: ObjectId | string;
  id?: string;
  title?: string;
  adType?: 'banner' | 'script' | string;
  placements?: string[] | string;
  adCode?: string;
  imageUrl?: string;
  targetUrl?: string;
  isActive?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export async function getAdsCollection(): Promise<Collection<AdDocument>> {
  const db = await getDatabase();
  return db.collection<AdDocument>('ads');
}
