import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiGet, apiPost, apiPut } from "../api.js";

// Formulier voor admins: een zaal aanmaken (/rooms/new) of bewerken (/rooms/:id/edit)
export default function RoomFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id !== undefined;

  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [floor, setFloor] = useState("");
  const [location, setLocation] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadRoom() {
      try {
        const room = await apiGet("/rooms/" + id);
        setName(room.name);
        setCapacity(String(room.capacity));
        setFloor(String(room.floor));
        setLocation(room.location);
      } catch (err) {
        setServerError(err.message);
      }
      setLoading(false);
    }

    if (isEdit) {
      loadRoom();
    }
  }, [id, isEdit]);

  function validate() {
    const newErrors = {};

    if (name.trim() === "") {
      newErrors.name = "Naam is verplicht.";
    }

    if (capacity === "" || Number(capacity) < 1) {
      newErrors.capacity = "Capaciteit moet groter zijn dan 0.";
    }

    if (floor === "" || Number(floor) < 0 || Number(floor) > 50) {
      newErrors.floor = "Verdieping moet tussen 0 en 50 liggen.";
    }

    if (location.trim() === "") {
      newErrors.location = "Locatie is verplicht.";
    }

    return newErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    const body = {
      name: name.trim(),
      capacity: Number(capacity),
      floor: Number(floor),
      location: location.trim(),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await apiPut("/rooms/" + id, body);
      } else {
        await apiPost("/rooms", body);
      }
      navigate("/");
    } catch (err) {
      setServerError(err.message);
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="page narrow">
        <p className="muted">Zaal laden...</p>
      </div>
    );
  }

  return (
    <div className="page narrow">
      <h1>{isEdit ? "Zaal bewerken" : "Nieuwe zaal"}</h1>

      <form className="form" onSubmit={handleSubmit} noValidate>
        {serverError && <div className="alert alert-error">{serverError}</div>}

        <div className="field">
          <label htmlFor="name">Naam</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="capacity">Capaciteit</label>
          <input
            id="capacity"
            type="number"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
          />
          {errors.capacity && (
            <span className="field-error">{errors.capacity}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="floor">Verdieping</label>
          <input
            id="floor"
            type="number"
            value={floor}
            onChange={(e) => setFloor(e.target.value)}
          />
          {errors.floor && <span className="field-error">{errors.floor}</span>}
        </div>

        <div className="field">
          <label htmlFor="location">Locatie</label>
          <input
            id="location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          {errors.location && (
            <span className="field-error">{errors.location}</span>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Bezig met opslaan..." : "Opslaan"}
          </button>
          <button
            type="button"
            className="btn btn-light"
            onClick={() => navigate(-1)}>
            Annuleren
          </button>
        </div>
      </form>
    </div>
  );
}
