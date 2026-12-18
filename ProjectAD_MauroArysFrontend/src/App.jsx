import { Link, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import RoomsPage from "./pages/RoomsPage.jsx";
import RoomFormPage from "./pages/RoomFormPage.jsx";
import BookingsPage from "./pages/BookingsPage.jsx";
import NewBookingPage from "./pages/NewBookingPage.jsx";
import EditBookingPage from "./pages/EditBookingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import AvailabilityPage from "./pages/AvailabilityPage.jsx";

function NotFoundPage() {
  return (
    <div className="page">
      <h1>Pagina niet gevonden</h1>
      <p>
        <Link to="/">Terug naar het zalenoverzicht</Link>
      </p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<RoomsPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/availability" element={<AvailabilityPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/bookings/new"
            element={
              <ProtectedRoute>
                <NewBookingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/:roomId/:id/edit"
            element={
              <ProtectedRoute>
                <EditBookingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/rooms/new"
            element={
              <ProtectedRoute adminOnly={true}>
                <RoomFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/rooms/:id/edit"
            element={
              <ProtectedRoute adminOnly={true}>
                <RoomFormPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}
