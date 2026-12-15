
const express = require("express");
const mysql = require("mysql2/promise");
const helmet = require("helmet");
require("dotenv").config();

const app = express();

app.use(helmet());
app.use(express.json({ limit: "1mb" }));

const pool = mysql.createPool({
  socketPath: process.env.DB_SOCKET,
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Database health check failed");
    res.status(503).json({ status: "error" });
  }
});

app.set("trust proxy", 1);
app.use(require("cookie-parser")());
app.use("/api/auth", require("./auth")(pool));

const port = Number(process.env.PORT || 3000);

let server;
async function start() {
  const schema = require("node:fs").readFileSync(__dirname + "/admins.sql", "utf8");
  for (const statement of schema.split(";")) {
    if (statement.trim()) await pool.query(statement);
  }
  const [teams] = await pool.query("SELECT id FROM Tribu LIMIT 1");
  if (!teams.length) {
    await pool.query(require("node:fs").readFileSync(__dirname + "/inserts.sql", "utf8"));
  }
  server = app.listen(port, "0.0.0.0", () => {
  console.log(`API démarrée sur le port ${port}`);
});

}
start().catch(error => {
  console.error("Database setup failed", error.code);
  process.exit(1);
});

async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);