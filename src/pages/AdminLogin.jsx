import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { adminLogin, setAdminToken } from "../api.js";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = event.currentTarget;
    try {
      const session = await adminLogin(form.username.value.trim(), form.password.value);
      setAdminToken(session.token);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-card">
        <h1>Admin sign in</h1>
        <p className="admin-lead">Manage client stories for the Inzo.Studio site.</p>
        <form className="admin-form" onSubmit={onSubmit}>
          <label>
            Username
            <input name="username" type="text" autoComplete="username" required />
          </label>
          <label>
            Password
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="admin-foot">
          <Link to="/">← Back to site</Link>
        </p>
      </div>
    </div>
  );
}
