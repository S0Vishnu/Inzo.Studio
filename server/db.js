import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DATABASE_PATH || path.join(__dirname, "data.sqlite");

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS client_stories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quote TEXT NOT NULL,
    author_line TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS contact_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    interest TEXT NOT NULL,
    website_url TEXT,
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

function seedAdmin() {
  const row = db.prepare("SELECT id FROM admin_users LIMIT 1").get();
  if (row) return;

  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "changeme";
  const password_hash = bcrypt.hashSync(password, 10);
  db.prepare("INSERT INTO admin_users (username, password_hash) VALUES (?, ?)").run(
    username,
    password_hash,
  );
  console.log(`[db] Created admin user "${username}" (set ADMIN_PASSWORD in .env to change)`);
}

function seedStories() {
  const count = db.prepare("SELECT COUNT(*) AS n FROM client_stories").get().n;
  if (count > 0) return;

  const stories = [
    {
      quote:
        "“Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.”",
      author_line: "— Founder, IBR Perfume",
      sort_order: 0,
    },
    {
      quote:
        "“Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt.”",
      author_line: "— Founder, Phytonutics",
      sort_order: 1,
    },
  ];

  const insert = db.prepare(
    "INSERT INTO client_stories (quote, author_line, sort_order) VALUES (?, ?, ?)",
  );
  for (const story of stories) {
    insert.run(story.quote, story.author_line, story.sort_order);
  }
}

seedAdmin();
seedStories();

export function listStories() {
  return db
    .prepare(
      "SELECT id, quote, author_line AS authorLine, sort_order AS sortOrder FROM client_stories ORDER BY sort_order ASC, id ASC",
    )
    .all();
}

export function getStory(id) {
  return db
    .prepare(
      "SELECT id, quote, author_line AS authorLine, sort_order AS sortOrder FROM client_stories WHERE id = ?",
    )
    .get(id);
}

export function createStory({ quote, authorLine, sortOrder = 0 }) {
  const result = db
    .prepare(
      "INSERT INTO client_stories (quote, author_line, sort_order) VALUES (?, ?, ?)",
    )
    .run(quote.trim(), authorLine.trim(), sortOrder);
  return getStory(result.lastInsertRowid);
}

export function updateStory(id, { quote, authorLine, sortOrder }) {
  const existing = getStory(id);
  if (!existing) return null;

  db.prepare(
    `UPDATE client_stories
     SET quote = ?, author_line = ?, sort_order = ?, updated_at = datetime('now')
     WHERE id = ?`,
  ).run(
    (quote ?? existing.quote).trim(),
    (authorLine ?? existing.authorLine).trim(),
    sortOrder ?? existing.sortOrder,
    id,
  );
  return getStory(id);
}

export function deleteStory(id) {
  const result = db.prepare("DELETE FROM client_stories WHERE id = ?").run(id);
  return result.changes > 0;
}

export function saveContactSubmission(payload) {
  const result = db
    .prepare(
      `INSERT INTO contact_submissions (name, email, interest, website_url, description)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(
      payload.name,
      payload.email,
      payload.interest,
      payload.websiteUrl || null,
      payload.description || null,
    );
  return { id: result.lastInsertRowid };
}

export function findAdminByUsername(username) {
  return db.prepare("SELECT * FROM admin_users WHERE username = ?").get(username);
}

export default db;
