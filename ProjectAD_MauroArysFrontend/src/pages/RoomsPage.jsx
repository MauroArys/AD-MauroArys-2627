import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiDelete, apiGet } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import RoomCard from "../components/RoomCard.jsx";

export default function RoomsPage() {
  const { user } = useAuth();
  const isAdmin = user != null && user.role === "Admin";

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [minCapacity, setMinCapacity] = useState("");
  const [equipment, setEquipment] = useState("");

  useEffect(() => {
    loadRooms();
  }, []);

  async function loadRooms() {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    params.set("pageSize", "50");
    if (search !== "") {
      params.set("search", search);
    }
    if (minCapacity !== "") {
      params.set("minCapacity", minCapacity);
    }
    if (equipment !== "") {
      params.set("equipment", equipment);
    }

    try {
      const data = await apiGet("/rooms?" + params.toString());
      setRooms(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    loadRooms();
  }

  async function handleDelete(room) {
    if (!window.confirm('Zaal "' + room.name + '" verwijderen?')) {
      return;
    }

    try {
      await apiDelete("/rooms/" + room.id);
      loadRooms();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Vergaderzalen</h1>
        {isAdmin && (
          <Link className="btn btn-primary" to="/rooms/new">
            Nieuwe zaal
          </Link>
        )}
      </div>

      <form className="filters" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Zoek op naam"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="number"
          min="1"
          placeholder="Min. capaciteit"
          value={minCapacity}
          onChange={(e) => setMinCapacity(e.target.value)}
        />
        <input
          type="text"
          placeholder="Uitrusting (bv. beamer)"
          value={equipment}
          onChange={(e) => setEquipment(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          Zoeken
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="muted">Zalen laden...</p>}
      {!loading && !error && rooms.length === 0 && (
        <p className="muted">Geen zalen gevonden.</p>
      )}

      <div className="grid">
        {rooms.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            isAdmin={isAdmin}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}
