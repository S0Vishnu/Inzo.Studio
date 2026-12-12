const TOKEN_KEY = "inzo_admin_token";

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function parseJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export async function fetchStories() {
  const data = await parseJson(await fetch("/api/stories"));
  return data.stories;
}

export async function fetchServices() {
  const data = await parseJson(await fetch("/api/services"));
  return data.services;
}

export async function fetchWorks() {
  const data = await parseJson(await fetch("/api/works"));
  return data.projects;
}

export async function submitContact(payload) {
  return parseJson(
    await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
}

export async function adminLogin(username, password) {
  return parseJson(
    await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    }),
  );
}

export async function adminFetchMe() {
  const token = getAdminToken();
  if (!token) throw new Error("Not signed in");
  return parseJson(
    await fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    }),
  );
}

async function adminFetch(path, options = {}) {
  const token = getAdminToken();
  if (!token) throw new Error("Not signed in");
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  if (response.status === 204) {
    return null;
  }
  return parseJson(response);
}

export function adminCreateStory(body) {
  return adminFetch("/api/admin/stories", { method: "POST", body: JSON.stringify(body) });
}

export function adminUpdateStory(id, body) {
  return adminFetch(`/api/admin/stories/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function adminDeleteStory(id) {
  return adminFetch(`/api/admin/stories/${id}`, { method: "DELETE" });
}

export function adminCreateService(body) {
  return adminFetch("/api/admin/services", { method: "POST", body: JSON.stringify(body) });
}

export function adminUpdateService(id, body) {
  return adminFetch(`/api/admin/services/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function adminDeleteService(id) {
  return adminFetch(`/api/admin/services/${id}`, { method: "DELETE" });
}

export function adminCreateWork(body) {
  return adminFetch("/api/admin/works", { method: "POST", body: JSON.stringify(body) });
}

export function adminUpdateWork(id, body) {
  return adminFetch(`/api/admin/works/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function adminDeleteWork(id) {
  return adminFetch(`/api/admin/works/${id}`, { method: "DELETE" });
}

export async function adminFetchServices() {
  const data = await adminFetch("/api/admin/services");
  return data.services;
}

export async function adminFetchWorks() {
  const data = await adminFetch("/api/admin/works");
  return data.projects;
}

export async function adminFetchStories() {
  const data = await adminFetch("/api/admin/stories");
  return data.stories;
}

export function adminArchiveService(id, archived) {
  return adminFetch(`/api/admin/services/${id}/archive`, {
    method: "PATCH",
    body: JSON.stringify({ archived }),
  });
}

export function adminArchiveWork(id, archived) {
  return adminFetch(`/api/admin/works/${id}/archive`, {
    method: "PATCH",
    body: JSON.stringify({ archived }),
  });
}

export function adminArchiveStory(id, archived) {
  return adminFetch(`/api/admin/stories/${id}/archive`, {
    method: "PATCH",
    body: JSON.stringify({ archived }),
  });
}

export async function adminUploadWorkThumbnail(file) {
  const token = getAdminToken();
  if (!token) throw new Error("Not signed in");

  const body = new FormData();
  body.append("thumbnail", file);

  const response = await fetch("/api/admin/works/thumbnail", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  return parseJson(response);
}
