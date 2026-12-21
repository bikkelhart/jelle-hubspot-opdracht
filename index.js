require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;
// Object type id van het custom object Rums in het Bikkelhart demo-account
const CUSTOM_OBJECT_TYPE = process.env.CUSTOM_OBJECT_TYPE || '2-48625379';
const PORT = process.env.PORT || 3000;

// De naam-property van Rums; die komt als eerste kolom in de tabel
const NAME_PROPERTY = 'rum';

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

// Haalt de keuzeopties van een dropdown-property op (bijv. landen)
async function getOptions(propertyName) {
  const response = await hubspot.get(`/crm/v3/properties/${CUSTOM_OBJECT_TYPE}/${propertyName}`);
  return response.data.options.filter((option) => !option.hidden);
}

// Haalt alle custom properties van het object op (dus niet de standaard hs_-velden),
// met de naam-property vooraan
async function getCustomProperties() {
  const response = await hubspot.get(`/crm/v3/properties/${CUSTOM_OBJECT_TYPE}`);
  return response.data.results
    .filter((property) => !property.hubspotDefined && !property.hidden)
    .sort((a, b) => (a.name === NAME_PROPERTY ? -1 : b.name === NAME_PROPERTY ? 1 : a.label.localeCompare(b.label)));
}

// Zet een ruwe HubSpot-waarde om naar iets leesbaars voor in de tabel
function formatValue(property, value) {
  if (value === null || value === undefined || value === '') return '';
  if (property.type === 'enumeration') {
    return value
      .split(';')
      .map((v) => (property.options.find((o) => o.value === v) || {}).label || v)
      .join(', ');
  }
  if (property.type === 'date' || property.type === 'datetime') {
    return new Date(value).toLocaleDateString('nl-NL');
  }
  return value;
}

// ROUTE 1: homepage met een tabel van alle Rums en al hun custom properties
app.get('/', async (req, res) => {
  try {
    const columns = await getCustomProperties();
    const response = await hubspot.get(`/crm/v3/objects/${CUSTOM_OBJECT_TYPE}`, {
      params: { properties: columns.map((c) => c.name).join(','), limit: 100 },
    });
    const rums = response.data.results.map((record) =>
      columns.map((column) => formatValue(column, record.properties[column.name]))
    );
    res.render('homepage', { title: 'Rums | Integrating With HubSpot I Practicum', columns, rums });
  } catch (error) {
    logError(error);
    res.status(500).send('Kon de records niet ophalen uit HubSpot. Kijk in de terminal voor details.');
  }
});

// ROUTE 2: formulier om een nieuwe rum toe te voegen
app.get('/update-cobj', async (req, res) => {
  try {
    const [countries, categories] = await Promise.all([
      getOptions('country_region'),
      getOptions('category_1'),
    ]);
    res.render('updates', {
      title: 'Update Custom Object Form | Integrating With HubSpot I Practicum',
      countries,
      categories,
    });
  } catch (error) {
    logError(error);
    res.status(500).send('Kon de formulieropties niet ophalen uit HubSpot. Kijk in de terminal voor details.');
  }
});

// ROUTE 3: formulierdata naar HubSpot sturen en terug naar de homepage
app.post('/update-cobj', async (req, res) => {
  const properties = {
    rum: req.body.rum,
    distillery_name: req.body.distillery_name,
    country_region: req.body.country_region,
    category_1: req.body.category_1,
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
