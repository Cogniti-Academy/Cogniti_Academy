const { MongoClient } = require("mongodb");

let db = null;

async function getDB() {
  if (db) return db;
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  db = client.db("cogniti_academy");
  return db;
}

module.exports = { getDB };
