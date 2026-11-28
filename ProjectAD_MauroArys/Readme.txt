# Boekingssysteem vergaderzalen

Web API (ASP.NET, .NET 10) voor het reserveren van vergaderzalen, met EF Core, SQLite en JWT.

## Opstarten
1. `dotnet ef database update`
2. `dotnet run`

De database wordt bij het opstarten geseed met zalen, boekingen, uitrusting en een admin.
De `app.http` bevat testverzoeken: log eerst in en plak de tokens bovenaan.

## Testgebruikers
| Gebruiker | Wachtwoord | Rol |
|-----------|------------|-----|
| admin     | Admin123!  | Admin |
| testuser  | geheim123  | User (zelf registreren via POST /auth/register) |