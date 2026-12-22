# HubSpot Custom Object Integration: Rums

Small Node.js app that fetches and creates records of the **Rums** custom object in the Bikkelhart demo account through the HubSpot CRM API. Internal demo for Bikkelhart, based on the [HubSpot Academy starter repository](https://github.com/HubSpot-Academy/integrating-with-hubspot-i-foundations-practicum).

Built with Express, Axios, dotenv and Pug.

## Way of working: developed with Claude Code

At Bikkelhart we now work with [Claude Code](https://www.claude.com/product/claude-code) as our standard tool for development work. This project was built with Claude Code as well: the setup, the code, the templates and the documentation. You can see this in the commit history through the `Co-Authored-By: Claude` trailer.

The work was reviewed by Jelle van den Berg. He made the decisions (such as using the existing Rums custom object from the demo account), reviewed the HubSpot setup and tested the app.

## Custom object list view

https://app.hubspot.com/contacts/6645431/objects/2-48625379/views/all/list

## HubSpot setup

**Service key** "Jelle HubSpot opdracht" in the demo account (the successor of private apps), with these scopes:

- `crm.schemas.custom` (read/write)
- `crm.objects.custom` (read/write)
- `crm.objects.contacts` (read/write)

**Custom object Rums** (`2-48625379`), which already existed in the demo account and is associated with Contacts.

The homepage shows **all custom properties** of Rums (21 columns). The columns and labels are fetched live from HubSpot, so a new property shows up in the table automatically.

The form fills in these properties:

| Property | Label | Type |
| --- | --- | --- |
| `rum` | Rum | string (the name, required) |
| `distillery_name` | Distillery Name | string |
| `country_region` | Country/Region | enumeration (countries) |
| `category_1` | Category 1 | enumeration (Aged, Light, Heavy, Mixed) |

The dropdown options in the form are fetched live from HubSpot.

## Getting started

1. Install the packages:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` and set `PRIVATE_APP_ACCESS` to the token of the service key. `.env` is listed in `.gitignore`, so it never ends up in the repository.
3. Start the app:
   ```
   node index.js
   ```
4. Open http://localhost:3000.

## Routes

| Method | Route | What it does |
| --- | --- | --- |
| GET | `/` | Fetches all rums with all their custom properties and shows them in a table (`homepage.pug`) |
| GET | `/update-cobj` | Shows the form (`updates.pug`) |
| POST | `/update-cobj` | Creates a new rum in HubSpot and redirects back to the homepage |

## Project structure

```
public/css/style.css
views/
  contacts.pug   (reference example)
  homepage.pug   (table with records)
  updates.pug    (form for new records)
.env.example
.gitignore
index.js
package.json
README.md
```
