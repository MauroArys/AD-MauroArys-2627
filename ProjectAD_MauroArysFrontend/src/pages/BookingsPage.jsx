import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiDelete, apiGet } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { formatDateTime } from "../dates.js";

export default function BookingsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [rooms, setRooms] = useState(null);
  const [roomId, setRoomId] = useState(searchParams.get("roomId") || "");
  const [date, setDate] = useState("");

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Eerst de zalen laden (voor de keuzelijst en de zaalnamen)
  useEffect(() => {
    async function loadRooms() {
      try {
        const data = await apiGet("/rooms?pageSize=50");
        setRooms(data);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }

    loadRooms();
  }, []);

  // Daarna de reserveringen, telkens als de zaal of de datum wijzigt
  useEffect(() => {
    loadBookings();
  }, [rooms, roomId, date]);

  async function loadBookings() {
    if (rooms === null) {
      return;
    }

    setLoading(true);
    setError("");

    let roomsToLoad = rooms;
    if (roomId !== "") {
      roomsToLoad = rooms.filter((room) => String(room.id) === roomId);
    }

    let query = "";
    if (date !== "") {
      query = "?date=" + date;
    }

    try {
      const all = [];
      for (const room of roomsToLoad) {
        const list = await apiGet("/rooms/" + room.id + "/bookings" + query);
        for (const booking of list) {
          all.push({
            id: booking.id,
            title: booking.title,
            startTime: booking.startTime,
            endTime: booking.endTime,
            bookedBy: booking.bookedBy,
            roomId: room.id,
            roomName: room.name,
          });
        }
      }

      all.sort((a, b) => a.startTime.localeCompare(b.startTime));
      setBookings(all);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function handleDelete(booking) {
    if (!window.confirm('Reservering "' + booking.title + '" annuleren?')) {
      return;
    }

    try {
      await apiDelete("/rooms/" + booking.roomId + "/bookings/" + booking.id);
      loadBookings();
    } catch (err) {
      setError(err.message);
    }
  }

  // Bewerken of annuleren mag de eigenaar van de reservering of een admin
  function canChange(booking) {
    if (!user) {
      return false;
    }
    return user.role === "Admin" || user.name === booking.bookedBy;
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Reserveringen</h1>
        <Link className="btn btn-primary" to="/bookings/new">
          Nieuwe reservering
        </Link>
      </div>

      <div className="filters">
        <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
          <option value="">Alle zalen</option>
          {rooms &&
            rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <button
          className="btn btn-light"
          onClick={() => {
            setRoomId("");
            setDate("");
          }}>
          Filters wissen
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="muted">Reserveringen laden...</p>}
      {!loading && !error && bookings.length === 0 && (
        <p className="muted">Geen reserveringen gevonden.</p>
      )}

      {bookings.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Zaal</th>
                <th>Titel</th>
                <th>Begin</th>
                <th>Einde</th>
                <th>Geboekt door</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.roomId + "-" + booking.id}>
                  <td>{booking.roomName}</td>
                  <td>{booking.title}</td>
                  <td>{formatDateTime(booking.startTime)}</td>
                  <td>{formatDateTime(booking.endTime)}</td>
                  <td>{booking.bookedBy}</td>
                  <td className="row-actions">
                    {canChange(booking) && (
                      <>
                        <Link
                          className="btn btn-light btn-small"
                          to={
                            "/bookings/" +
                            booking.roomId +
                            "/" +
                            booking.id +
                            "/edit"
                          }>
                          Bewerken
                        </Link>
                        <button
                          className="btn btn-danger btn-small"
                          onClick={() => handleDelete(booking)}>
                          Annuleren
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
