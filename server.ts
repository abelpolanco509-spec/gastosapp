import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const db = new Database("finance.db");
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    country TEXT,
    country_code TEXT,
    currency TEXT DEFAULT 'EUR',
    profile_picture TEXT,
    profile_picture_scale REAL DEFAULT 1,
    savings_goal REAL DEFAULT 0,
    spending_limit REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT CHECK(type IN ('income', 'expense')) NOT NULL,
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    description TEXT,
    frequency TEXT DEFAULT 'once',
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    const { name, email, password, country, country_code, currency } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const info = db.prepare("INSERT INTO users (name, email, password, country, country_code, currency) VALUES (?, ?, ?, ?, ?, ?)").run(name, email, hashedPassword, country, country_code, currency);
      res.json({ id: info.lastInsertRowid });
    } catch (err: any) {
      if (err.code === 'SQLITE_CONSTRAINT') {
        return res.status(400).json({ error: "Email already exists" });
      }
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { 
      id: user.id, 
      name: user.name, 
      email: user.email, 
      country: user.country, 
      country_code: user.country_code,
      currency: user.currency,
      profile_picture: user.profile_picture,
      profile_picture_scale: user.profile_picture_scale || 1,
      savings_goal: user.savings_goal, 
      spending_limit: user.spending_limit 
    } });
  });

  // Transaction Routes
  app.get("/api/transactions", authenticate, (req: any, res) => {
    const transactions = db.prepare("SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC").all(req.user.id);
    res.json(transactions);
  });

  app.post("/api/transactions", authenticate, (req: any, res) => {
    const { type, amount, category, date, description, frequency } = req.body;
    const info = db.prepare("INSERT INTO transactions (user_id, type, amount, category, date, description, frequency) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(req.user.id, type, amount, category, date, description, frequency || 'once');
    res.json({ id: info.lastInsertRowid });
  });

  app.delete("/api/transactions/:id", authenticate, (req: any, res) => {
    db.prepare("DELETE FROM transactions WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  // User Settings Routes
  app.put("/api/user/settings", authenticate, (req: any, res) => {
    const { savings_goal, spending_limit, country, country_code, currency, profile_picture, profile_picture_scale } = req.body;
    db.prepare("UPDATE users SET savings_goal = ?, spending_limit = ?, country = ?, country_code = ?, currency = ?, profile_picture = ?, profile_picture_scale = ? WHERE id = ?")
      .run(savings_goal, spending_limit, country, country_code, currency, profile_picture, profile_picture_scale, req.user.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
