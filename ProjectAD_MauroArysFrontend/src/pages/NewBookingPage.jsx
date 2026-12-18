import { useSearchParams } from "react-router-dom";
import BookingForm from "../components/BookingForm.jsx";

export default function NewBookingPage() {
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get("roomId") || "";
  const start = searchParams.get("start") || "";
  const end = searchParams.get("end") || "";

  return (
    <div className="page narrow">
      <h1>Nieuwe reservering</h1>
      <BookingForm
        initialRoomId={roomId}
        initialStart={start}
        initialEnd={end}
      />
    </div>
  );
}
