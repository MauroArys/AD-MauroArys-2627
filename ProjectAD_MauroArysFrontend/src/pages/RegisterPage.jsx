import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiPost } from "../api.js";
import { useAuth } from '../AuthContext.jsx';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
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
    if (password.length < 6) {
      newErrors.password = "Wachtwoord moet minstens 6 tekens bevatten.";
    }
    if (confirm !== password) {
      newErrors.confirm = "De wachtwoorden komen niet overeen.";
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const body = { username: username.trim(), password: password };
      await apiPost("/auth/register", body);

      // Na het registreren meteen inloggen
      const data = await apiPost("/auth/login", body);
      login(data.token);
      navigate("/");
    } catch (err) {
      setServerError(err.message);
    }
    setSaving(false);
  }

  return (
    <div className="page narrow">
      <h1>Registreren</h1>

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

        <div className="field">
          <label htmlFor="confirm">Wachtwoord herhalen</label>
          <input
            id="confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {errors.confirm && (
            <span className="field-error">{errors.confirm}</span>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Bezig..." : "Account maken"}
          </button>
        </div>

        <p className="muted">
          Heb je al een account? <Link to="/login">Log hier in</Link>
        </p>
      </form>
    </div>
  );
}
