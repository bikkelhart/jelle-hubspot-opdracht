# HubSpot Custom Object Integration: Pokémon

Kleine Node.js-app die records van een **Pokémon** custom object in HubSpot ophaalt en aanmaakt via de HubSpot CRM API. Interne demo voor Bikkelhart.

Gebouwd met Express, Axios, dotenv en Pug.

## Lijstweergave van het custom object

<!-- Vervang deze link door de link die `npm run setup` geeft -->
https://app.hubspot.com/contacts/<account-id>/objects/<custom-object-id>/views/all/list

## HubSpot-inrichting

**Private app** in een developer test account, met deze scopes:

- `crm.schemas.custom` (read/write)
- `crm.objects.custom` (read/write)
- `crm.objects.contacts` (read/write)

**Custom object Pokémon** met drie properties:

| Property | Label | Type |
| --- | --- | --- |
| `name` | Name | string (tekst) |
| `pokemon_type` | Type | enumeration (Fire, Water, Grass, ...) |
| `level` | Level | number |

Het object is geassocieerd met **Contacts** en heeft drie voorbeeldrecords: Pikachu, Charmander en Bulbasaur.

## Aan de slag

1. Installeer de packages:
   ```
   npm install
   ```
2. Kopieer `.env.example` naar `.env` en vul `PRIVATE_APP_ACCESS` in met het access token van je private app. `.env` staat in `.gitignore` en komt dus niet in de repository.
3. Maak het custom object en de voorbeeldrecords aan (eenmalig):
   ```
   npm run setup
   ```
   Het script geeft de waarde voor `CUSTOM_OBJECT_TYPE` (zet die in `.env`) en de link naar de lijstweergave (zet die hierboven in de README).
4. Start de app:
   ```
   node index.js
   ```
5. Open http://localhost:3000.

## Routes

| Methode | Route | Wat het doet |
| --- | --- | --- |
| GET | `/` | Haalt alle Pokémon op, met alle custom properties, en toont ze in een tabel (`homepage.pug`) |
| GET | `/update-cobj` | Toont het formulier (`updates.pug`) |
| POST | `/update-cobj` | Maakt een nieuw record aan in HubSpot en stuurt je terug naar de homepage |

## Projectstructuur

```
public/css/style.css
scripts/setup-custom-object.js
views/
  contacts.pug   (referentievoorbeeld)
  homepage.pug   (tabel met records)
  updates.pug    (formulier voor nieuwe records)
.env.example
.gitignore
index.js
package.json
README.md
```
