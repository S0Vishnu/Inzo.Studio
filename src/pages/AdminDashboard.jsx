import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  adminArchiveService,
  adminArchiveStory,
  adminArchiveWork,
  adminCreateService,
  adminCreateStory,
  adminCreateWork,
  adminDeleteService,
  adminDeleteStory,
  adminDeleteWork,
  adminFetchMe,
  adminFetchServices,
  adminFetchStories,
  adminFetchWorks,
  adminUpdateService,
  adminUpdateStory,
  adminUpdateWork,
  adminUploadWorkThumbnail,
  clearAdminToken,
} from "../api.js";

const TABS = [
  { id: "services", label: "What we do" },
  { id: "works", label: "Recent works" },
  { id: "stories", label: "Client stories" },
];

function parseTags(text) {
  return text
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function parseChallengeJson(text) {
  const trimmed = text.trim();
  if (!trimmed) return null;
  return JSON.parse(trimmed);
}

function emptyForm(tab) {
  if (tab === "services") return { title: "", body: "", sortOrder: 0 };
  if (tab === "works") {
    return {
      slug: "",
      name: "",
      category: "",
      summary: "",
      tagsText: "",
      challengeJson: "",
      thumbnailUrl: "",
      sortOrder: 0,
    };
  }
  return { quote: "", authorLine: "", sortOrder: 0 };
}

function formFromItem(tab, item) {
  if (tab === "services") {
    return { title: item.title, body: item.body, sortOrder: item.sortOrder };
  }
  if (tab === "works") {
    return {
      slug: item.slug,
      name: item.name,
      category: item.category,
      summary: item.summary,
      tagsText: (item.tags || []).join(", "),
      challengeJson: item.challenge ? JSON.stringify(item.challenge, null, 2) : "",
      thumbnailUrl: item.thumbnailUrl || "",
      sortOrder: item.sortOrder,
    };
  }
  return { quote: item.quote, authorLine: item.authorLine, sortOrder: item.sortOrder };
}

function IconEdit() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M11.333 2a1.886 1.886 0 0 1 2.667 2.667L5.11 13.556 2 14.667l1.111-3.11L11.333 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function IconArchive() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M2.667 4.667h10.666M5.333 4.667V3.333h5.334v1.334M4 4.667v7.333h8V4.667" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.667 7.333h2.666" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function IconRestore() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M3.333 8a4.667 4.667 0 1 0 1.367-3.3M3.333 4.667V8h3.334" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconDelete() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M3.333 4.667h9.334M6.667 7.333v4M9.333 7.333v4M4.667 4.667l.333 8h6l.333-8M6.667 4.667V3.333h2.666v1.334" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AdminModal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-modal-title" onClick={(e) => e.stopPropagation()}>
        <header className="admin-modal-head">
          <h2 id="admin-modal-title">{title}</h2>
          <button type="button" className="admin-icon-btn" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div className="admin-modal-body">{children}</div>
      </div>
    </div>
  );
}

function ConfirmDialog({ title, message, onConfirm, onCancel, busy }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onCancel();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onCancel]);

  return (
    <div className="admin-modal-backdrop" onClick={onCancel}>
      <div className="admin-modal admin-modal-confirm" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <header className="admin-modal-head"><h2>{title}</h2></header>
        <div className="admin-modal-body">
          <p>{message}</p>
          <div className="admin-modal-actions">
            <button type="button" className="btn btn-line" onClick={onCancel} disabled={busy}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={onConfirm} disabled={busy}>{busy ? "Deleting…" : "Delete"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [tab, setTab] = useState("services");
  const [services, setServices] = useState([]);
  const [works, setWorks] = useState([]);
  const [stories, setStories] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm("services"));
  const [confirm, setConfirm] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const me = await adminFetchMe();
    setUsername(me.username);
    const [svc, work, storyItems] = await Promise.all([
      adminFetchServices(),
      adminFetchWorks(),
      adminFetchStories(),
    ]);
    setServices(svc);
    setWorks(work);
    setStories(storyItems);
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await load();
      } catch {
        if (alive) navigate("/admin/login", { replace: true });
      }
    })();
    return () => {
      alive = false;
    };
  }, [navigate]);

  function signOut() {
    clearAdminToken();
    navigate("/admin/login", { replace: true });
  }

  function openCreate() {
    setError("");
    setForm(emptyForm(tab));
    setModal({ mode: "create", tab });
  }

  function openEdit(item) {
    setError("");
    setForm(formFromItem(tab, item));
    setModal({ mode: "edit", tab, item });
  }

  function closeModal() {
    if (!busy) setModal(null);
  }

  async function submitForm(event) {
    event.preventDefault();
    if (!modal) return;
    setError("");
    setBusy(true);
    try {
      if (modal.tab === "services") {
        const body = { title: form.title, body: form.body, sortOrder: Number(form.sortOrder) || 0 };
        if (modal.mode === "create") await adminCreateService(body);
        else await adminUpdateService(modal.item.id, body);
      } else if (modal.tab === "works") {
        const body = {
          slug: form.slug,
          name: form.name,
          category: form.category,
          summary: form.summary,
          tags: parseTags(form.tagsText),
          challenge: form.challengeJson ? parseChallengeJson(form.challengeJson) : null,
          thumbnailUrl: form.thumbnailUrl || null,
          sortOrder: Number(form.sortOrder) || 0,
        };
        if (modal.mode === "create") await adminCreateWork(body);
        else await adminUpdateWork(modal.item.dbId, body);
      } else {
        const body = { quote: form.quote, authorLine: form.authorLine, sortOrder: Number(form.sortOrder) || 0 };
        if (modal.mode === "create") await adminCreateStory(body);
        else await adminUpdateStory(modal.item.id, body);
      }
      setModal(null);
      await load();
    } catch (err) {
      setError(err.message || "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleArchive(item) {
    setError("");
    setBusy(true);
    try {
      const archived = !item.archived;
      if (tab === "services") await adminArchiveService(item.id, archived);
      else if (tab === "works") await adminArchiveWork(item.dbId, archived);
      else await adminArchiveStory(item.id, archived);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!confirm) return;
    setBusy(true);
    try {
      if (confirm.tab === "services") await adminDeleteService(confirm.id);
      else if (confirm.tab === "works") await adminDeleteWork(confirm.id);
      else await adminDeleteStory(confirm.id);
      setConfirm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function modalTitle() {
    const tabLabel = TABS.find((t) => t.id === modal?.tab)?.label || "Item";
    return modal?.mode === "create" ? `Add — ${tabLabel}` : `Edit — ${tabLabel}`;
  }

  function renderForm() {
    if (modal?.tab === "services") {
      return (
        <>
          <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
          <label>Description<textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={4} required /></label>
          <label>Sort order<input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></label>
        </>
      );
    }
    if (modal?.tab === "works") {
      return (
        <>
          <label>Slug<input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required /></label>
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Category<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required /></label>
          <label>
            Thumbnail
            {form.thumbnailUrl ? (
              <img className="admin-thumbnail-preview" src={form.thumbnailUrl} alt="" />
            ) : null}
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setError("");
                setBusy(true);
                try {
                  const { url } = await adminUploadWorkThumbnail(file);
                  setForm({ ...form, thumbnailUrl: url });
                } catch (err) {
                  setError(err.message || "Upload failed.");
                } finally {
                  setBusy(false);
                  e.target.value = "";
                }
              }}
            />
            <input
              value={form.thumbnailUrl}
              onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
              placeholder="/uploads/works/… or https://"
            />
          </label>
          <label>Summary<textarea value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} rows={3} required /></label>
          <label>Tags (comma-separated)<input value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} /></label>
          <label>Challenge JSON (optional)<textarea value={form.challengeJson} onChange={(e) => setForm({ ...form, challengeJson: e.target.value })} rows={4} /></label>
          <label>Sort order<input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></label>
        </>
      );
    }
    return (
      <>
        <label>Quote<textarea value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} rows={4} required /></label>
        <label>Author line<input value={form.authorLine} onChange={(e) => setForm({ ...form, authorLine: e.target.value })} required /></label>
        <label>Sort order<input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></label>
      </>
    );
  }

  function CardActions({ item, deleteLabel }) {
    return (
      <div className="admin-item-card-actions">
        <button type="button" className="admin-icon-btn" aria-label="Edit" disabled={busy} onClick={() => openEdit(item)}><IconEdit /></button>
        <button type="button" className="admin-icon-btn" aria-label={item.archived ? "Restore" : "Archive"} disabled={busy} onClick={() => toggleArchive(item)}>{item.archived ? <IconRestore /> : <IconArchive />}</button>
        <button type="button" className="admin-icon-btn admin-icon-btn-danger" aria-label="Delete" disabled={busy} onClick={() => setConfirm({ tab, id: tab === "works" ? item.dbId : item.id, label: deleteLabel })}><IconDelete /></button>
      </div>
    );
  }

  const items = tab === "services" ? services : tab === "works" ? works : stories;

  return (
    <div className="admin-page">
      <div className="admin-shell">
        <header className="admin-top">
          <div>
            <h1>Site content</h1>
            <p className="admin-lead">Signed in as {username || "admin"}</p>
          </div>
          <div className="admin-actions">
            <Link className="btn btn-ghost" to="/">View site</Link>
            <button type="button" className="btn btn-line" onClick={signOut}>Sign out</button>
          </div>
        </header>

        {error && !modal ? <p className="form-error">{error}</p> : null}

        <div className="admin-tabs-bar">
          <div className="admin-tabs" role="tablist" aria-label="Content sections">
            {TABS.map((entry) => (
              <button key={entry.id} type="button" role="tab" aria-selected={tab === entry.id} className={`admin-tab${tab === entry.id ? " is-active" : ""}`} onClick={() => setTab(entry.id)}>{entry.label}</button>
            ))}
          </div>
          <button type="button" className="btn btn-primary admin-add-btn" onClick={openCreate}>+ Add</button>
        </div>

        <div className="admin-item-grid">
          {items.map((item) => {
            if (tab === "services") {
              return (
                <article key={item.id} className={`admin-item-card${item.archived ? " is-archived" : ""}`}>
                  <CardActions item={item} deleteLabel={item.title} />
                  <p className="admin-item-kicker">{item.n}</p>
                  <h3 className="admin-item-title">{item.title}</h3>
                  <p className="admin-meta">{item.body}</p>
                  {item.archived ? <span className="admin-badge">Archived</span> : null}
                </article>
              );
            }
            if (tab === "works") {
              return (
                <article key={item.dbId} className={`admin-item-card${item.archived ? " is-archived" : ""}`}>
                  <CardActions item={item} deleteLabel={item.name} />
                  {item.thumbnailUrl ? <img className="admin-work-thumb" src={item.thumbnailUrl} alt="" /> : null}
                  <h3 className="admin-item-title">{item.name}</h3>
                  <p className="admin-meta">{item.category}</p>
                  <p className="admin-meta">{item.summary}</p>
                  {item.archived ? <span className="admin-badge">Archived</span> : null}
                </article>
              );
            }
            return (
              <article key={item.id} className={`admin-item-card${item.archived ? " is-archived" : ""}`}>
                <CardActions item={item} deleteLabel="this story" />
                <blockquote><p>{item.quote}</p><footer>{item.authorLine}</footer></blockquote>
                {item.archived ? <span className="admin-badge">Archived</span> : null}
              </article>
            );
          })}
        </div>
      </div>

      {modal ? (
        <AdminModal title={modalTitle()} onClose={closeModal}>
          <form className="admin-form" onSubmit={submitForm}>
            {renderForm()}
            {error ? <p className="form-error">{error}</p> : null}
            <div className="admin-modal-actions">
              <button type="button" className="btn btn-line" onClick={closeModal} disabled={busy}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : modal.mode === "create" ? "Create" : "Save changes"}</button>
            </div>
          </form>
        </AdminModal>
      ) : null}

      {confirm ? (
        <ConfirmDialog title="Delete item?" message={`Delete "${confirm.label}"? This cannot be undone.`} onConfirm={confirmDelete} onCancel={() => !busy && setConfirm(null)} busy={busy} />
      ) : null}
    </div>
  );
}
