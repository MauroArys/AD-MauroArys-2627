# Boekingssysteem voor vergaderzalen

Web API (ASP.NET Core, .NET 10) met EF Core, SQLite en JWT.

## Opstarten

```bash
dotnet ef database update
dotnet run
```

De database wordt bij het opstarten automatisch gevuld met voorbeelddata. De API draait op `https://localhost:7184`.

## Testgebruikers

| Gebruikersnaam | Wachtwoord  | Rol   |
|----------------|-------------|-------|
| `admin`        | `Admin123!` | Admin |
| `testuser`     | `geheim123` | User (eerst registreren via `POST /auth/register`) |

Zalen beheren kan enkel als admin. Een reservering maken kan als je ingelogd bent.

## Testen

Het bestand `app.http` bevat testverzoeken. Log eerst in en plak het token bovenaan in `@adminToken` en `@userToken`.


# Front-end boekingssysteem voor vergaderzalen

React-toepassing (Vite) die praat met de Web API van het boekingssysteem.

## Vereisten
- Node.js 20.19 of hoger
- De API moet draaien op `http://localhost:5064`

## Opstarten
1. Start eerst de API (zie de README van de API).
2. In deze map:

```bash
npm install
npm run dev
```

3. Open `http://localhost:5173`.

Draait de API op een andere poort? Pas dan `API_URL` aan bovenaan `src/api.js`. Draait deze app op een andere poort dan 5173, pas dan de CORS-instelling in `Program.cs` van de API aan.

## Testgebruikers

| Gebruikersnaam | Wachtwoord  | Rol   |
|----------------|-------------|-------|
| `admin`        | `Admin123!` | Admin |
| zelf registreren in de app | min. 6 tekens | User |

## Schermen

| Scherm | Pad | Toegang |
|--------|-----|---------|
| Zalenoverzicht (zoeken, min. capaciteit, uitrusting) | `/` | Iedereen |
| Reserveringsoverzicht (filter op zaal en datum) | `/bookings` | Iedereen |
| Beschikbaarheid (vrije zalen in een periode) | `/availability` | Iedereen |
| Inloggen en registreren | `/login`, `/register` | Iedereen |
| Nieuwe reservering | `/bookings/new` | Ingelogd |
| Reservering bewerken | `/bookings/:roomId/:id/edit` | Ingelogd |
| Zaal aanmaken of bewerken | `/rooms/new`, `/rooms/:id/edit` | Admin |

Een reservering bewerken of annuleren kan de eigenaar of een admin. Zalen beheren kan enkel een admin.

## Hoe het werkt
- Na het inloggen bewaart de app het JWT-token in `localStorage` en stuurt het mee in de `Authorization`-header (`src/api.js`).
- Naam en rol van de gebruiker worden uit het token gelezen (`src/AuthContext.jsx`). De knoppen die je ziet hangen daarvan af, maar de echte beveiliging zit in de API (401 en 403).
- Beveiligde schermen zijn afgeschermd met `src/components/ProtectedRoute.jsx`. Ben je niet ingelogd, dan ga je naar `/login` en kom je daarna terug waar je naartoe wou.
- Het reserveringsformulier controleert de invoer vooraf (zaal gekozen, titel ingevuld, einde na begin). De API controleert daarna altijd opnieuw en de melding bij een overlap komt uit de API.

## Mappenstructuur

```
src/
├── components/   # Navbar, ProtectedRoute, RoomCard, BookingForm
├── pages/        # Eén bestand per scherm
├── api.js        # Alle verzoeken naar de API
├── AuthContext.jsx
├── dates.js      # Datums omzetten en tonen
├── App.jsx       # Routes
├── main.jsx
└── index.css     # Opmaak (gewone CSS)
```
