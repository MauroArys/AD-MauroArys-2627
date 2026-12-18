import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  let userName = "";
  if (user) {
    userName = user.name;
    if (user.role === "Admin") {
      userName = userName + " (admin)";
    }
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Vergaderzalen
        </Link>

        <div className="nav-links">
          <NavLink to="/" end>
            Zalen
          </NavLink>
          <NavLink to="/bookings" end>
            Reserveringen
          </NavLink>
          <NavLink to="/availability">Beschikbaarheid</NavLink>
          {user && <NavLink to="/bookings/new">Nieuwe reservering</NavLink>}
        </div>

        <div className="nav-user">
          {user && (
            <>
              <span className="user-name">{userName}</span>
              <button className="btn btn-light" onClick={handleLogout}>
                Uitloggen
              </button>
            </>
          )}
          {!user && (
            <>
              <NavLink to="/login">Inloggen</NavLink>
              <NavLink to="/register">Registreren</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
