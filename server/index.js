import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createPortfolioProject,
  createService,
  createStory,
  deletePortfolioProject,
  deleteService,
  deleteStory,
  listContactServiceOptions,
  listPortfolioProjects,
  listPortfolioProjectsAdmin,
  listServices,
  listServicesAdmin,
  listStories,
  listStoriesAdmin,
  saveContactSubmission,
  setPortfolioProjectArchived,
  setServiceArchived,
  setStoryArchived,
  updatePortfolioProject,
  updateService,
  updateStory,
} from "./db.js";
import { login, requireAuth } from "./auth.js";
import { sendContactEmail } from "./mail.js";
import { uploadsRoot, workThumbnailUpload } from "./workThumbnailUpload.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, "..", "dist");

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "32kb" }));
app.use("/uploads", express.static(uploadsRoot));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/stories", (_req, res) => {
  res.json({ stories: listStories() });
});

app.get("/api/services", (_req, res) => {
  res.json({ services: listServices() });
});

app.get("/api/works", (_req, res) => {
  res.json({ projects: listPortfolioProjects() });
});

app.post("/api/contact", async (req, res) => {
  const { name, email, interest, websiteUrl, description } = req.body || {};

  if (!name?.trim() || !email?.trim() || !interest?.trim()) {
    res.status(400).json({ error: "Name, email, and service are required." });
    return;
  }
  const allowedServices = listContactServiceOptions();
  if (!allowedServices.includes(interest)) {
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

app.get("/api/admin/services", requireAuth, (_req, res) => {
  res.json({ services: listServicesAdmin() });
});

app.get("/api/admin/works", requireAuth, (_req, res) => {
  res.json({ projects: listPortfolioProjectsAdmin() });
});

app.get("/api/admin/stories", requireAuth, (_req, res) => {
  res.json({ stories: listStoriesAdmin() });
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

app.patch("/api/admin/stories/:id/archive", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const archived = Boolean(req.body?.archived);
  const story = setStoryArchived(id, archived);
  if (!story) {
    res.status(404).json({ error: "Story not found." });
    return;
  }
  res.json({ story });
});

app.post("/api/admin/services", requireAuth, (req, res) => {
  const { title, body, sortOrder } = req.body || {};
  if (!title?.trim() || !body?.trim()) {
    res.status(400).json({ error: "Title and body are required." });
    return;
  }
  const service = createService({ title, body, sortOrder: Number(sortOrder) || 0 });
  res.status(201).json({ service });
});

app.put("/api/admin/services/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const service = updateService(id, req.body || {});
  if (!service) {
    res.status(404).json({ error: "Service not found." });
    return;
  }
  res.json({ service });
});

app.delete("/api/admin/services/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!deleteService(id)) {
    res.status(404).json({ error: "Service not found." });
    return;
  }
  res.status(204).end();
});

app.patch("/api/admin/services/:id/archive", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const archived = Boolean(req.body?.archived);
  const service = setServiceArchived(id, archived);
  if (!service) {
    res.status(404).json({ error: "Service not found." });
    return;
  }
  res.json({ service });
});

app.post("/api/admin/works/thumbnail", requireAuth, (req, res) => {
  workThumbnailUpload.single("thumbnail")(req, res, (error) => {
    if (error) {
      res.status(400).json({ error: error.message || "Upload failed." });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: "Thumbnail file is required." });
      return;
    }
    res.status(201).json({ url: `/uploads/works/${req.file.filename}` });
  });
});

app.post("/api/admin/works", requireAuth, (req, res) => {
  const { slug, name, category, summary, tags, challenge, sortOrder, thumbnailUrl } = req.body || {};
  if (!slug?.trim() || !name?.trim() || !category?.trim() || !summary?.trim()) {
    res.status(400).json({ error: "Slug, name, category, and summary are required." });
    return;
  }
  try {
    const project = createPortfolioProject({
      slug,
      name,
      category,
      summary,
      tags: Array.isArray(tags) ? tags : [],
      challenge: challenge || null,
      sortOrder: Number(sortOrder) || 0,
      thumbnailUrl: thumbnailUrl || null,
    });
    res.status(201).json({ project });
  } catch (error) {
    if (String(error.message || "").includes("UNIQUE")) {
      res.status(409).json({ error: "Slug already exists." });
      return;
    }
    throw error;
  }
});

app.put("/api/admin/works/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const body = req.body || {};
  try {
    const project = updatePortfolioProject(id, {
      slug: body.slug,
      name: body.name,
      category: body.category,
      summary: body.summary,
      tags: body.tags,
      challenge: body.challenge,
      sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
      thumbnailUrl: body.thumbnailUrl,
    });
    if (!project) {
      res.status(404).json({ error: "Project not found." });
      return;
    }
    res.json({ project });
  } catch (error) {
    if (String(error.message || "").includes("UNIQUE")) {
      res.status(409).json({ error: "Slug already exists." });
      return;
    }
    throw error;
  }
});

app.delete("/api/admin/works/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!deletePortfolioProject(id)) {
    res.status(404).json({ error: "Project not found." });
    return;
  }
  res.status(204).end();
});

app.patch("/api/admin/works/:id/archive", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const archived = Boolean(req.body?.archived);
  const project = setPortfolioProjectArchived(id, archived);
  if (!project) {
    res.status(404).json({ error: "Project not found." });
    return;
  }
  res.json({ project });
});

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
