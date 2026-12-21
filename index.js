require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;
const CUSTOM_OBJECT_TYPE = process.env.CUSTOM_OBJECT_TYPE;
const PORT = process.env.PORT || 3000;

// De custom properties van het Pokémon object
const PROPERTIES = ['name', 'pokemon_type', 'level'];

const hubspot = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: {
    Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json',
  },
});

function logError(error) {
  console.error(error.response ? error.response.data : error.message);
}

// ROUTE 1: homepage met een tabel van alle Pokémon-records
app.get('/', async (req, res) => {
  try {
    const response = await hubspot.get(`/crm/v3/objects/${CUSTOM_OBJECT_TYPE}`, {
      params: { properties: PROPERTIES.join(','), limit: 100 },
    });
    const pokemons = response.data.results;
    res.render('homepage', { title: 'Pokémon | Integrating With HubSpot I Practicum', pokemons });
  } catch (error) {
    logError(error);
    res.status(500).send('Kon de records niet ophalen uit HubSpot. Kijk in de terminal voor details.');
  }
});

// ROUTE 2: formulier om een nieuw record toe te voegen
app.get('/update-cobj', (req, res) => {
  res.render('updates', { title: 'Update Custom Object Form | Integrating With HubSpot I Practicum' });
});

// ROUTE 3: formulierdata naar HubSpot sturen en terug naar de homepage
app.post('/update-cobj', async (req, res) => {
  const properties = {
    name: req.body.name,
    pokemon_type: req.body.pokemon_type,
    level: req.body.level,
  };

  try {
    await hubspot.post(`/crm/v3/objects/${CUSTOM_OBJECT_TYPE}`, { properties });
    res.redirect('/');
  } catch (error) {
    logError(error);
    res.status(500).send('Kon het record niet aanmaken in HubSpot. Kijk in de terminal voor details.');
  }
});

app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}`));
