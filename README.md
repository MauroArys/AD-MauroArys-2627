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
