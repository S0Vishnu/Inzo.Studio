import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createStory,
  deleteStory,
  listStories,
  saveContactSubmission,
  updateStory,
} from "./db.js";
import { login, requireAuth } from "./auth.js";
import { sendContactEmail } from "./mail.js";

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "32kb" }));

const SERVICES = [
  "Shopify Store Development",
  "Custom Theme Development",
  "Support & Maintenance",
  "Integrations",
  "Asset Design & Creation",
  "Not sure yet",
];

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/stories", (_req, res) => {
  res.json({ stories: listStories() });
});

app.post("/api/contact", async (req, res) => {
  const { name, email, interest, websiteUrl, description } = req.body || {};

  if (!name?.trim() || !email?.trim() || !interest?.trim()) {
    res.status(400).json({ error: "Name, email, and service are required." });
    return;
  }
  if (!SERVICES.includes(interest)) {
    res.status(400).json({ error: "Invalid service selection." });
    return;
  }

  const payload = {
    name: name.trim(),
    email: email.trim(),
    interest: interest.trim(),
    websiteUrl: websiteUrl?.trim() || "",
    description: description?.trim() || "",
  };

  saveContactSubmission(payload);

  try {
    const mail = await sendContactEmail(payload);
    res.status(201).json({ ok: true, mail });
  } catch (error) {
    console.error("[mail]", error);
    res.status(502).json({ error: "Message saved but email could not be sent." });
  }
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    res.status(400).json({ error: "Username and password are required." });
    return;
  }
  const session = login(username, password);
  if (!session) {
    res.status(401).json({ error: "Invalid credentials." });
    return;
  }
  res.json(session);
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ username: req.user.username });
});

app.post("/api/admin/stories", requireAuth, (req, res) => {
  const { quote, authorLine, sortOrder } = req.body || {};
  if (!quote?.trim() || !authorLine?.trim()) {
    res.status(400).json({ error: "Quote and author line are required." });
    return;
  }
  const story = createStory({
    quote,
    authorLine,
    sortOrder: Number(sortOrder) || 0,
  });
  res.status(201).json({ story });
});

app.put("/api/admin/stories/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const story = updateStory(id, req.body || {});
  if (!story) {
    res.status(404).json({ error: "Story not found." });
    return;
  }
  res.json({ story });
});

app.delete("/api/admin/stories/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!deleteStory(id)) {
    res.status(404).json({ error: "Story not found." });
    return;
  }
  res.status(204).end();
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, "..", "dist");

if (process.env.NODE_ENV === "production") {
  app.use(express.static(distDir));
  app.get(/^(?!\/api\/).*/, (_req, res, next) => {
    const indexFile = path.join(distDir, "index.html");
    res.sendFile(indexFile, (error) => {
      if (error) {
        next(error);
      }
    });
  });
}

app.listen(port, () => {
  console.log(`[api] http://localhost:${port}`);
});
