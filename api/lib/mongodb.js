import { MongoClient } from 'mongodb';

let cachedClient = globalThis._rasoiMongoClient || null;
let cachedDb = globalThis._rasoiMongoDb || null;

export async function getDb() {
  const uri = process.env.MONGODB_URI;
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
