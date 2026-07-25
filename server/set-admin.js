require("dotenv").config();
const { getDB } = require("./models/User");

const ADMIN_EMAIL = process.argv[2];

if (!ADMIN_EMAIL) {
  console.error("Uso: node set-admin.js <email>");
  process.exit(1);
}

async function run() {
  const db = await getDB();
  const result = await db.collection("users").updateOne(
    { email: ADMIN_EMAIL.toLowerCase() },
    { $set: { role: "admin" } }
  );
  if (result.matchedCount === 0) {
    console.log("Usuario no encontrado:", ADMIN_EMAIL);
  } else {
    console.log("✓ Rol admin asignado a:", ADMIN_EMAIL);
  }
  process.exit(0);
}

run().catch((err) => { console.error(err); process.exit(1); });
