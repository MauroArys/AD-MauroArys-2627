import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const NAME_CLAIM = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name";
const ROLE_CLAIM =
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

// Haalt de gebruikersnaam en rol uit het JWT-token.
// Geeft null terug als het token ontbreekt, kapot of verlopen is.
function readUser(token) {
  if (!token) {
    return null;
  }

  try {
    const payloadPart = token.split(".")[1];
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));

    if (payload.exp * 1000 < Date.now()) {
      return null;
    }

    return {
      name: payload[NAME_CLAIM],
      role: payload[ROLE_CLAIM],
    };
  } catch (err) {
    return null;
  }
}

function loadUser() {
  const user = readUser(localStorage.getItem("token"));
  if (user === null) {
    localStorage.removeItem("token");
  }
  return user;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);

  function login(token) {
    localStorage.setItem("token", token);
    setUser(readUser(token));
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  const value = { user: user, login: login, logout: logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
