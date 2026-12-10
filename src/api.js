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
