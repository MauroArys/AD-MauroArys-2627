import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPost, apiPut } from "../api.js";
import { toApiValue, toInputValue } from "../dates.js";

// Formulier om een reservering te maken (booking = leeg) of te bewerken (booking = bestaande reservering)
export default function BookingForm({
  booking,
  initialRoomId,
  initialStart,
  initialEnd,
}) {
  const navigate = useNavigate();
  const isEdit = booking != null;

  const [rooms, setRooms] = useState([]);
  const [roomId, setRoomId] = useState(initialRoomId || "");
  const [title, setTitle] = useState(isEdit ? booking.title : "");
  const [startTime, setStartTime] = useState(
    isEdit ? toInputValue(booking.startTime) : initialStart || "",
  );
  const [endTime, setEndTime] = useState(
    isEdit ? toInputValue(booking.endTime) : initialEnd || "",
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadRooms() {
      try {
        const data = await apiGet("/rooms?pageSize=50");
        setRooms(data);
      } catch (err) {
        setServerError(err.message);
      }
    }

    loadRooms();
  }, []);

  // Client-side validatie: geeft een object met een melding per fout veld
  function validate() {
    const newErrors = {};

    if (roomId === "") {
      newErrors.roomId = "Kies een zaal.";
    }

    if (title.trim() === "") {
      newErrors.title = "Titel is verplicht.";
    } else if (title.length > 100) {
      newErrors.title = "Titel mag maximaal 100 tekens bevatten.";
    }

    if (startTime === "") {
      newErrors.startTime = "Begintijd is verplicht.";
    }

    if (endTime === "") {
      newErrors.endTime = "Eindtijd is verplicht.";
    }

    if (startTime !== "" && endTime !== "" && endTime <= startTime) {
      newErrors.endTime = "Eindtijd moet na de begintijd liggen.";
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
      title: title.trim(),
      startTime: toApiValue(startTime),
      endTime: toApiValue(endTime),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await apiPut("/rooms/" + roomId + "/bookings/" + booking.id, body);
      } else {
        await apiPost("/rooms/" + roomId + "/bookings", body);
      }
      navigate("/bookings?roomId=" + roomId);
    } catch (err) {
      setServerError(err.message);
    }
    setSaving(false);
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {serverError && <div className="alert alert-error">{serverError}</div>}

      <div className="field">
        <label htmlFor="room">Zaal</label>
        <select
          id="room"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          disabled={isEdit}>
          <option value="">Kies een zaal...</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name} ({room.capacity} personen)
            </option>
          ))}
        </select>
        {errors.roomId && <span className="field-error">{errors.roomId}</span>}
      </div>

      <div className="field">
        <label htmlFor="title">Titel</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="bv. Teamoverleg"
        />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </div>

      <div className="field">
        <label htmlFor="start">Begin</label>
        <input
          id="start"
          type="datetime-local"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />
        {errors.startTime && (
          <span className="field-error">{errors.startTime}</span>
        )}
      </div>

      <div className="field">
        <label htmlFor="end">Einde</label>
        <input
          id="end"
          type="datetime-local"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />
        {errors.endTime && (
          <span className="field-error">{errors.endTime}</span>
        )}
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving
            ? "Bezig met opslaan..."
            : isEdit
              ? "Wijzigingen opslaan"
              : "Reservering maken"}
        </button>
        <button
          type="button"
          className="btn btn-light"
          onClick={() => navigate(-1)}>
          Annuleren
        </button>
      </div>
    </form>
  );
}
