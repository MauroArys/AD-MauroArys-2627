import { useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../api.js";
import { formatDateTime, toApiValue } from "../dates.js";

export default function AvailabilityPage() {
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [minCapacity, setMinCapacity] = useState("");
  const [equipment, setEquipment] = useState("");

  const [rooms, setRooms] = useState([]);
  const [period, setPeriod] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  // Client-side validatie
  function validate() {
    const newErrors = {};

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

    const params = new URLSearchParams();
    params.set("start", toApiValue(startTime));
    params.set("end", toApiValue(endTime));
    if (minCapacity !== "") {
      params.set("minCapacity", minCapacity);
    }
    if (equipment !== "") {
      params.set("equipment", equipment);
    }

    setLoading(true);
    try {
      const data = await apiGet("/rooms/available?" + params.toString());
      setRooms(data);
      setPeriod({ start: startTime, end: endTime });
    } catch (err) {
      setServerError(err.message);
    }
    setLoading(false);
  }

  // Link naar het reserveringsformulier, met zaal en periode al ingevuld
  function bookingLink(room) {
    const params = new URLSearchParams();
    params.set("roomId", room.id);
    params.set("start", period.start);
    params.set("end", period.end);
    return "/bookings/new?" + params.toString();
  }

  return (
    <div className="page">
      <h1>Beschikbaarheid</h1>
      <p className="muted">
        Kies een periode en bekijk welke zalen dan vrij zijn.
      </p>

      <form
        className="form availability-form"
        onSubmit={handleSubmit}
        noValidate>
        {serverError && <div className="alert alert-error">{serverError}</div>}

        <div className="availability-fields">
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

          <div className="field">
            <label htmlFor="minCapacity">Min. capaciteit (optioneel)</label>
            <input
              id="minCapacity"
              type="number"
              min="1"
              value={minCapacity}
              onChange={(e) => setMinCapacity(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="equipment">Uitrusting (optioneel)</label>
            <input
              id="equipment"
              type="text"
              placeholder="bv. beamer"
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Zoeken..." : "Zoek vrije zalen"}
          </button>
        </div>
      </form>

      {loading && <p className="muted">Vrije zalen zoeken...</p>}

      {period && !loading && (
        <>
          <h2>
            Vrij van {formatDateTime(period.start)} tot{" "}
            {formatDateTime(period.end)}
          </h2>

          {rooms.length === 0 && (
            <p className="muted">Geen vrije zalen in deze periode.</p>
          )}

          <div className="grid">
            {rooms.map((room) => (
              <div key={room.id} className="card">
                <h3>{room.name}</h3>
                <p className="muted">{room.location}</p>

                <ul className="facts">
                  <li>{room.capacity} personen</li>
                  <li>Verdieping {room.floor}</li>
                </ul>

                <div className="card-actions">
                  <Link className="btn btn-primary" to={bookingLink(room)}>
                    Reserveren
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
