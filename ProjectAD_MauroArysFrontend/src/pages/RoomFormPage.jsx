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
  const [equipmentList, setEquipmentList] = useState([]);
  const [newEquipment, setNewEquipment] = useState("");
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

        const equipment = await apiGet("/rooms/" + id + "/equipment");
        setEquipmentList(equipment.map((item) => item.name));
      } catch (err) {
        setServerError(err.message);
      }
      setLoading(false);
    }

    if (isEdit) {
      loadRoom();
    }
  }, [id, isEdit]);

  // Een stuk uitrusting aan de lijst toevoegen (nog niet opgeslagen in de API)
  function addEquipment() {
    const item = newEquipment.trim();

    if (item === "") {
      return;
    }

    if (item.length > 100) {
      setErrors({ equipment: "Uitrusting mag maximaal 100 tekens bevatten." });
      return;
    }

    const exists = equipmentList.some(
      (e) => e.toLowerCase() === item.toLowerCase(),
    );
    if (exists) {
      setErrors({ equipment: "Deze uitrusting staat er al bij." });
      return;
    }

    setEquipmentList(equipmentList.concat(item));
    setNewEquipment("");
    setErrors({});
  }

  function removeEquipment(item) {
    setEquipmentList(equipmentList.filter((e) => e !== item));
  }

  // Enter in het uitrustingsveld voegt toe, en verstuurt het formulier niet
  function handleEquipmentKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      addEquipment();
    }
  }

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

    if (newEquipment.trim() !== "") {
      newErrors.equipment =
        "Je typte uitrusting maar voegde ze nog niet toe. Klik op Toevoegen of wis het veld.";
    }

    if (floor === "" || Number(floor) < 0 || Number(floor) > 5) {
      newErrors.floor = "Verdieping moet tussen 0 en 5 liggen.";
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
      equipment: equipmentList,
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
            min="0"
            max="5"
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

        <div className="field">
          <label htmlFor="equipment">Uitrusting</label>
          <div className="equipment-input">
            <input
              id="equipment"
              type="text"
              placeholder="bv. Beamer"
              value={newEquipment}
              onChange={(e) => setNewEquipment(e.target.value)}
              onKeyDown={handleEquipmentKeyDown}
            />
            <button
              type="button"
              className="btn btn-light"
              onClick={addEquipment}>
              Toevoegen
            </button>
          </div>
          {errors.equipment && (
            <span className="field-error">{errors.equipment}</span>
          )}

          <div className="tags">
            {equipmentList.map((item) => (
              <span key={item} className="tag">
                {item}
                <button
                  type="button"
                  className="tag-remove"
                  aria-label={"Verwijder " + item}
                  onClick={() => removeEquipment(item)}>
                  ×
                </button>
              </span>
            ))}
            {equipmentList.length === 0 && (
              <span className="muted">Nog geen uitrusting toegevoegd.</span>
            )}
          </div>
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
