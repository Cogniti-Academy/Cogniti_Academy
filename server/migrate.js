require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { getDB } = require("./models/User");

async function migrate() {
  const users = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "users.json"), "utf-8"));

  const db = await getDB();
  const collection = db.collection("users");

  for (const user of users) {
    const exists = await collection.findOne({ email: user.email });
    if (!exists) {
      await collection.insertOne({ ...user, email: user.email.toLowerCase() });
      console.log(`✓ Migrado: ${user.email}`);
    } else {
      console.log(`- Ya existe: ${user.email}`);
    }
  }

  console.log("Migración completada.");
  process.exit(0);
}

migrate().catch((err) => {
  console.error("Error en migración:", err);
  process.exit(1);
});
