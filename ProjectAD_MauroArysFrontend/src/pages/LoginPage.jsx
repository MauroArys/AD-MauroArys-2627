import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiPost } from "../api.js";
import { useAuth } from "../AuthContext.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Waar moeten we naartoe na het inloggen?
  let from = "/";
  if (location.state && location.state.from) {
    from = location.state.from;
  }

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const newErrors = {};
    if (username.trim() === "") {
      newErrors.username = "Gebruikersnaam is verplicht.";
    }
    if (password === "") {
      newErrors.password = "Wachtwoord is verplicht.";
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const data = await apiPost("/auth/login", {
        username: username.trim(),
        password: password,
      });
      login(data.token);
      navigate(from, { replace: true });
    } catch (err) {
      if (err.status === 401) {
        setServerError("Ongeldige gebruikersnaam of wachtwoord.");
      } else {
        setServerError(err.message);
      }
    }
    setSaving(false);
  }

  return (
    <div className="page narrow">
      <h1>Inloggen</h1>

      <form className="form" onSubmit={handleSubmit} noValidate>
        {serverError && <div className="alert alert-error">{serverError}</div>}

        <div className="field">
          <label htmlFor="username">Gebruikersnaam</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          {errors.username && (
            <span className="field-error">{errors.username}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="password">Wachtwoord</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {errors.password && (
            <span className="field-error">{errors.password}</span>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Bezig..." : "Inloggen"}
          </button>
        </div>

        <p className="muted">
          Nog geen account? <Link to="/register">Registreer hier</Link>
        </p>
      </form>
    </div>
  );
}
