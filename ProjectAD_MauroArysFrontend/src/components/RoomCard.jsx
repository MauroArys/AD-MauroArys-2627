import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../api.js";

export default function RoomCard({ room, isAdmin, onDelete }) {
  const [equipment, setEquipment] = useState([]);

  useEffect(() => {
    async function loadEquipment() {
      try {
        const data = await apiGet("/rooms/" + room.id + "/equipment");
        setEquipment(data);
      } catch (err) {
        setEquipment([]);
      }
    }

    loadEquipment();
  }, [room.id]);

  return (
    <div className="card">
      <h3>{room.name}</h3>
      <p className="muted">{room.location}</p>

      <ul className="facts">
        <li>{room.capacity} personen</li>
        <li>Verdieping {room.floor}</li>
      </ul>

      <div className="tags">
        {equipment.map((item) => (
          <span key={item.id} className="tag">
            {item.name}
          </span>
        ))}
        {equipment.length === 0 && (
          <span className="muted">Geen uitrusting</span>
        )}
      </div>

      <div className="card-actions">
        <Link
          className="btn btn-primary"
          to={"/bookings/new?roomId=" + room.id}>
          Reserveren
        </Link>
        <Link className="btn btn-light" to={"/bookings?roomId=" + room.id}>
          Reserveringen
        </Link>
      </div>

      {isAdmin && (
        <div className="card-actions">
          <Link className="btn btn-light" to={"/rooms/" + room.id + "/edit"}>
            Bewerken
          </Link>
          <button className="btn btn-danger" onClick={() => onDelete(room)}>
            Verwijderen
          </button>
        </div>
      )}
    </div>
  );
}
