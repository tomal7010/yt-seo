import { MongoClient, type Db, type Collection } from 'mongodb';

export interface TokenDocument {
  _id?: unknown;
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
