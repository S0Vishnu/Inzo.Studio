import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedPortfolioProjects, seedServices } from "./seed-content.js";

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

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS portfolio_projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    summary TEXT NOT NULL,
    tags_json TEXT NOT NULL DEFAULT '[]',
    challenge_json TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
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

function seedServicesTable() {
  const count = db.prepare("SELECT COUNT(*) AS n FROM services").get().n;
  if (count > 0) return;

  const insert = db.prepare(
    "INSERT INTO services (title, body, sort_order) VALUES (?, ?, ?)",
  );
  for (const row of seedServices) {
    insert.run(row.title, row.body, row.sort_order);
  }
}

function seedPortfolioTable() {
  const count = db.prepare("SELECT COUNT(*) AS n FROM portfolio_projects").get().n;
  if (count > 0) return;

  const insert = db.prepare(
    `INSERT INTO portfolio_projects (slug, name, category, summary, tags_json, challenge_json, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  for (const row of seedPortfolioProjects) {
    insert.run(
      row.slug,
      row.name,
      row.category,
      row.summary,
      JSON.stringify(row.tags || []),
      row.challenge ? JSON.stringify(row.challenge) : null,
      row.sort_order,
    );
  }
}

function formatServiceNumber(sortOrder) {
  return String(sortOrder + 1).padStart(2, "0");
}

function mapPortfolioRow(row) {
  return {
    id: row.slug,
    slug: row.slug,
    dbId: row.id,
    name: row.name,
    category: row.category,
    summary: row.summary,
    tags: JSON.parse(row.tags_json || "[]"),
    challenge: row.challenge_json ? JSON.parse(row.challenge_json) : null,
    sortOrder: row.sort_order,
    archived: Boolean(row.archived),
    thumbnailUrl: row.thumbnail_url || null,
  };
}

function ensureArchivedColumns() {
  for (const table of ["client_stories", "services", "portfolio_projects"]) {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all();
    if (!cols.some((col) => col.name === "archived")) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN archived INTEGER NOT NULL DEFAULT 0`);
    }
  }
}

function ensurePortfolioThumbnailColumn() {
  const cols = db.prepare("PRAGMA table_info(portfolio_projects)").all();
  if (!cols.some((col) => col.name === "thumbnail_url")) {
    db.exec("ALTER TABLE portfolio_projects ADD COLUMN thumbnail_url TEXT");
  }
}

ensureArchivedColumns();
ensurePortfolioThumbnailColumn();

seedAdmin();
seedStories();
seedServicesTable();
seedPortfolioTable();

const storySelect =
  "id, quote, author_line AS authorLine, sort_order AS sortOrder, archived FROM client_stories";

export function listStories() {
  return db
    .prepare(
      `SELECT ${storySelect} WHERE archived = 0 ORDER BY sort_order ASC, id ASC`,
    )
    .all()
    .map((row) => ({ ...row, archived: Boolean(row.archived) }));
}

export function listStoriesAdmin() {
  return db
    .prepare(`SELECT ${storySelect} ORDER BY archived ASC, sort_order ASC, id ASC`)
    .all()
    .map((row) => ({ ...row, archived: Boolean(row.archived) }));
}

export function getStory(id) {
  const row = db.prepare(`SELECT ${storySelect} WHERE id = ?`).get(id);
  if (!row) return null;
  return { ...row, archived: Boolean(row.archived) };
}

export function createStory({ quote, authorLine, sortOrder = 0 }) {
  const result = db
    .prepare(
      "INSERT INTO client_stories (quote, author_line, sort_order) VALUES (?, ?, ?)",
    )
    .run(quote.trim(), authorLine.trim(), sortOrder);
  return getStory(result.lastInsertRowid);
}

export function updateStory(id, { quote, authorLine, sortOrder, archived }) {
  const existing = getStory(id);
  if (!existing) return null;

  db.prepare(
    `UPDATE client_stories
     SET quote = ?, author_line = ?, sort_order = ?, archived = ?, updated_at = datetime('now')
     WHERE id = ?`,
  ).run(
    (quote ?? existing.quote).trim(),
    (authorLine ?? existing.authorLine).trim(),
    sortOrder ?? existing.sortOrder,
    archived !== undefined ? (archived ? 1 : 0) : existing.archived ? 1 : 0,
    id,
  );
  return getStory(id);
}

export function setStoryArchived(id, archived) {
  const result = db
    .prepare(
      `UPDATE client_stories SET archived = ?, updated_at = datetime('now') WHERE id = ?`,
    )
    .run(archived ? 1 : 0, id);
  if (!result.changes) return null;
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

const serviceSelect = "id, title, body, sort_order AS sortOrder, archived FROM services";

function mapServiceRow(row) {
  return {
    ...row,
    archived: Boolean(row.archived),
    n: formatServiceNumber(row.sortOrder),
  };
}

export function listServices() {
  return db
    .prepare(
      `SELECT ${serviceSelect} WHERE archived = 0 ORDER BY sort_order ASC, id ASC`,
    )
    .all()
    .map(mapServiceRow);
}

export function listServicesAdmin() {
  return db
    .prepare(
      `SELECT ${serviceSelect} ORDER BY archived ASC, sort_order ASC, id ASC`,
    )
    .all()
    .map(mapServiceRow);
}

export function getService(id) {
  const row = db.prepare(`SELECT ${serviceSelect} WHERE id = ?`).get(id);
  if (!row) return null;
  return mapServiceRow(row);
}

export function createService({ title, body, sortOrder = 0 }) {
  const result = db
    .prepare("INSERT INTO services (title, body, sort_order) VALUES (?, ?, ?)")
    .run(title.trim(), body.trim(), sortOrder);
  return getService(result.lastInsertRowid);
}

export function updateService(id, { title, body, sortOrder, archived }) {
  const existing = getService(id);
  if (!existing) return null;

  db.prepare(
    `UPDATE services
     SET title = ?, body = ?, sort_order = ?, archived = ?, updated_at = datetime('now')
     WHERE id = ?`,
  ).run(
    (title ?? existing.title).trim(),
    (body ?? existing.body).trim(),
    sortOrder ?? existing.sortOrder,
    archived !== undefined ? (archived ? 1 : 0) : existing.archived ? 1 : 0,
    id,
  );
  return getService(id);
}

export function setServiceArchived(id, archived) {
  const result = db
    .prepare(`UPDATE services SET archived = ?, updated_at = datetime('now') WHERE id = ?`)
    .run(archived ? 1 : 0, id);
  if (!result.changes) return null;
  return getService(id);
}

export function deleteService(id) {
  const result = db.prepare("DELETE FROM services WHERE id = ?").run(id);
  return result.changes > 0;
}

export function listContactServiceOptions() {
  const titles = db
    .prepare(
      "SELECT title FROM services WHERE archived = 0 ORDER BY sort_order ASC, id ASC",
    )
    .all()
    .map((row) => row.title);
  return [...titles, "Not sure yet"];
}

const portfolioSelect = `id, slug, name, category, summary, tags_json, challenge_json, sort_order, archived, thumbnail_url`;

export function listPortfolioProjects() {
  return db
    .prepare(
      `SELECT ${portfolioSelect}
       FROM portfolio_projects
       WHERE archived = 0
       ORDER BY sort_order ASC, id ASC`,
    )
    .all()
    .map((row) => mapPortfolioRow(row));
}

export function listPortfolioProjectsAdmin() {
  return db
    .prepare(
      `SELECT ${portfolioSelect}
       FROM portfolio_projects
       ORDER BY archived ASC, sort_order ASC, id ASC`,
    )
    .all()
    .map((row) => mapPortfolioRow(row));
}

export function getPortfolioProject(idOrSlug) {
  const row = db
    .prepare(
      `SELECT ${portfolioSelect}
       FROM portfolio_projects
       WHERE id = ? OR slug = ?`,
    )
    .get(Number.isFinite(Number(idOrSlug)) ? Number(idOrSlug) : -1, String(idOrSlug));
  if (!row) return null;
  return mapPortfolioRow(row);
}

export function createPortfolioProject({
  slug,
  name,
  category,
  summary,
  tags = [],
  challenge = null,
  sortOrder = 0,
  thumbnailUrl = null,
}) {
  const result = db
    .prepare(
      `INSERT INTO portfolio_projects (slug, name, category, summary, tags_json, challenge_json, sort_order, thumbnail_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      slug.trim(),
      name.trim(),
      category.trim(),
      summary.trim(),
      JSON.stringify(tags),
      challenge ? JSON.stringify(challenge) : null,
      sortOrder,
      thumbnailUrl?.trim() || null,
    );
  return getPortfolioProject(result.lastInsertRowid);
}

export function updatePortfolioProject(id, fields) {
  const existing = getPortfolioProject(id);
  if (!existing) return null;

  const tags = fields.tags ?? existing.tags;
  const challenge =
    fields.challenge !== undefined ? fields.challenge : existing.challenge;

  const archived =
    fields.archived !== undefined ? fields.archived : existing.archived;

  const thumbnailUrl =
    fields.thumbnailUrl !== undefined ? fields.thumbnailUrl : existing.thumbnailUrl;

  db.prepare(
    `UPDATE portfolio_projects
     SET slug = ?, name = ?, category = ?, summary = ?, tags_json = ?, challenge_json = ?,
         sort_order = ?, archived = ?, thumbnail_url = ?, updated_at = datetime('now')
     WHERE id = ?`,
  ).run(
    (fields.slug ?? existing.slug).trim(),
    (fields.name ?? existing.name).trim(),
    (fields.category ?? existing.category).trim(),
    (fields.summary ?? existing.summary).trim(),
    JSON.stringify(tags),
    challenge ? JSON.stringify(challenge) : null,
    fields.sortOrder ?? existing.sortOrder,
    archived ? 1 : 0,
    thumbnailUrl?.trim() || null,
    existing.dbId,
  );
  return getPortfolioProject(existing.dbId);
}

export function setPortfolioProjectArchived(id, archived) {
  const result = db
    .prepare(
      `UPDATE portfolio_projects SET archived = ?, updated_at = datetime('now') WHERE id = ?`,
    )
    .run(archived ? 1 : 0, id);
  if (!result.changes) return null;
  return getPortfolioProject(id);
}

export function deletePortfolioProject(id) {
  const result = db.prepare("DELETE FROM portfolio_projects WHERE id = ?").run(id);
  return result.changes > 0;
}

export default db;
