import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiGet } from "../api.js";
import BookingForm from "../components/BookingForm.jsx";

export default function EditBookingPage() {
  const { roomId, id } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooking() {
      try {
        const data = await apiGet("/rooms/" + roomId + "/bookings/" + id);
        setBooking(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadBooking();
  }, [roomId, id]);

  return (
    <div className="page narrow">
      <h1>Reservering bewerken</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {!booking && !error && <p className="muted">Reservering laden...</p>}
      {booking && <BookingForm booking={booking} initialRoomId={roomId} />}
    </div>
  );
}
