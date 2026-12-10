import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  adminCreateStory,
  adminDeleteStory,
  adminFetchMe,
  adminUpdateStory,
  clearAdminToken,
  fetchStories,
} from "../api.js";

const emptyDraft = { quote: "", authorLine: "", sortOrder: 0 };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [stories, setStories] = useState([]);
  const [draft, setDraft] = useState(emptyDraft);
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(emptyDraft);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const me = await adminFetchMe();
    setUsername(me.username);
    setStories(await fetchStories());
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

  async function createStory(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await adminCreateStory({
        quote: draft.quote,
        authorLine: draft.authorLine,
        sortOrder: Number(draft.sortOrder) || 0,
      });
      setDraft(emptyDraft);
      setStories(await fetchStories());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function startEdit(story) {
    setEditingId(story.id);
    setEditDraft({
      quote: story.quote,
      authorLine: story.authorLine,
      sortOrder: story.sortOrder,
    });
  }

  async function saveEdit(event) {
    event.preventDefault();
    if (!editingId) return;
    setError("");
    setBusy(true);
    try {
      await adminUpdateStory(editingId, {
        quote: editDraft.quote,
        authorLine: editDraft.authorLine,
        sortOrder: Number(editDraft.sortOrder) || 0,
      });
      setEditingId(null);
      setStories(await fetchStories());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeStory(id) {
    if (!window.confirm("Delete this client story?")) return;
    setError("");
    setBusy(true);
    try {
      await adminDeleteStory(id);
      if (editingId === id) setEditingId(null);
      setStories(await fetchStories());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-shell">
        <header className="admin-top">
          <div>
            <h1>Client stories</h1>
            <p className="admin-lead">Signed in as {username || "admin"}</p>
          </div>
          <div className="admin-actions">
            <Link className="btn btn-ghost" to="/">
              View site
            </Link>
            <button type="button" className="btn btn-line" onClick={signOut}>
              Sign out
            </button>
          </div>
        </header>

        {error ? <p className="form-error">{error}</p> : null}

        <section className="admin-card">
          <h2>Add story</h2>
          <form className="admin-form" onSubmit={createStory}>
            <label>
              Quote
              <textarea
                value={draft.quote}
                onChange={(e) => setDraft({ ...draft, quote: e.target.value })}
                rows={4}
                required
              />
            </label>
            <label>
              Author line
              <input
                value={draft.authorLine}
                onChange={(e) => setDraft({ ...draft, authorLine: e.target.value })}
                placeholder="— Founder, Brand"
                required
              />
            </label>
            <label>
              Sort order
              <input
                type="number"
                value={draft.sortOrder}
                onChange={(e) => setDraft({ ...draft, sortOrder: e.target.value })}
              />
            </label>
            <button className="btn btn-primary" type="submit" disabled={busy}>
              Create
            </button>
          </form>
        </section>

        <section className="admin-card">
          <h2>All stories</h2>
          <div className="admin-table">
            {stories.map((story) => (
              <article className="admin-row" key={story.id}>
                {editingId === story.id ? (
                  <form className="admin-form admin-form-inline" onSubmit={saveEdit}>
                    <label>
                      Quote
                      <textarea
                        value={editDraft.quote}
                        onChange={(e) => setEditDraft({ ...editDraft, quote: e.target.value })}
                        rows={3}
                        required
                      />
                    </label>
                    <label>
                      Author line
                      <input
                        value={editDraft.authorLine}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, authorLine: e.target.value })
                        }
                        required
                      />
                    </label>
                    <label>
                      Sort order
                      <input
                        type="number"
                        value={editDraft.sortOrder}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, sortOrder: e.target.value })
                        }
                      />
                    </label>
                    <div className="admin-row-actions">
                      <button className="btn btn-primary" type="submit" disabled={busy}>
                        Save
                      </button>
                      <button
                        className="btn btn-line"
                        type="button"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <blockquote>
                      <p>{story.quote}</p>
                      <footer>{story.authorLine}</footer>
                    </blockquote>
                    <p className="admin-meta">Order: {story.sortOrder}</p>
                    <div className="admin-row-actions">
                      <button
                        className="btn btn-line"
                        type="button"
                        onClick={() => startEdit(story)}
                        disabled={busy}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-line"
                        type="button"
                        onClick={() => removeStory(story.id)}
                        disabled={busy}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
