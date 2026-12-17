import { MongoClient } from 'mongodb';

let cachedClient = globalThis._rasoiMongoClient || null;
let cachedDb = globalThis._rasoiMongoDb || null;

function resolveMongoUri() {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  if (process.env.MONGO_URI) return process.env.MONGO_URI;
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const prefixedKey = Object.keys(process.env).find((k) => k.endsWith('_MONGODB_URI') && process.env[k]);
  return prefixedKey ? process.env[prefixedKey] : null;
}

export async function getDb() {
  const uri = resolveMongoUri();
  if (!uri) {
    const err = new Error('MONGODB_URI environment variable is not configured');
    err.code = 'MONGODB_NOT_CONFIGURED';
    throw err;
  }

  if (cachedClient && cachedDb) {
    return cachedDb;
  }

  const client = new MongoClient(uri);
  await client.connect();
  const dbName = process.env.MONGODB_DB || 'rasoi_jodo';
  const db = client.db(dbName);

  globalThis._rasoiMongoClient = client;
  globalThis._rasoiMongoDb = db;
  cachedClient = client;
  cachedDb = db;
  return db;
}
