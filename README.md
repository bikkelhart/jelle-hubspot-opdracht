# HubSpot Custom Object Integration: Rums

Kleine Node.js-app die records van het custom object **Rums** in het Bikkelhart demo-account ophaalt en aanmaakt via de HubSpot CRM API. Interne demo voor Bikkelhart, gebaseerd op de [starter-repository van HubSpot Academy](https://github.com/HubSpot-Academy/integrating-with-hubspot-i-foundations-practicum).

Gebouwd met Express, Axios, dotenv en Pug.

## Werkwijze: ontwikkeld met Claude Code

Bij Bikkelhart werken we tegenwoordig standaard met [Claude Code](https://www.claude.com/product/claude-code) voor ons development werk. Ook dit project is met Claude Code gebouwd: de opzet, de code, de templates en de documentatie. In de commitgeschiedenis zie je dat terug aan de vermelding `Co-Authored-By: Claude`.

Het werk is gecontroleerd door Jelle van den Berg. Hij heeft de keuzes gemaakt (zoals het custom object Rums uit het demo-account), de HubSpot-inrichting beoordeeld en de werking van de app getest.

## Lijstweergave van het custom object

https://app.hubspot.com/contacts/6645431/objects/2-48625379/views/all/list

## HubSpot-inrichting

**Service key** "Jelle HubSpot opdracht" in het demo-account (de opvolger van private apps), met deze scopes:

- `crm.schemas.custom` (read/write)
- `crm.objects.custom` (read/write)
- `crm.objects.contacts` (read/write)

**Custom object Rums** (`2-48625379`), dat al bestond in het demo-account en is geassocieerd met Contacts.

De homepage toont **alle custom properties** van Rums (21 kolommen). De kolommen en labels worden live uit HubSpot opgehaald, dus een nieuwe property verschijnt vanzelf in de tabel.

Het formulier vult deze properties in:

| Property | Label | Type |
| --- | --- | --- |
| `rum` | Rum | string (de naam, verplicht) |
| `distillery_name` | Distillery Name | string |
| `country_region` | Country/Region | enumeration (landen) |
| `category_1` | Category 1 | enumeration (Aged, Light, Heavy, Mixed) |

De keuzeopties in het formulier worden live uit HubSpot opgehaald.

## Aan de slag

1. Installeer de packages:
   ```
   npm install
   ```
2. Kopieer `.env.example` naar `.env` en vul `PRIVATE_APP_ACCESS` in met het token van de service key. `.env` staat in `.gitignore` en komt dus niet in de repository.
3. Start de app:
   ```
   node index.js
   ```
4. Open http://localhost:3000.

## Routes

| Methode | Route | Wat het doet |
| --- | --- | --- |
| GET | `/` | Haalt alle rums op, met al hun custom properties, en toont ze in een tabel (`homepage.pug`) |
| GET | `/update-cobj` | Toont het formulier (`updates.pug`) |
| POST | `/update-cobj` | Maakt een nieuwe rum aan in HubSpot en stuurt je terug naar de homepage |

## Projectstructuur

```
public/css/style.css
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
