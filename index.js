require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;
// Object type id of the Rums custom object in the Bikkelhart demo account
const CUSTOM_OBJECT_TYPE = process.env.CUSTOM_OBJECT_TYPE || '2-48625379';
const PORT = process.env.PORT || 3000;

// The name property of Rums; shown as the first column in the table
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

// Fetches the options of a dropdown property (e.g. countries)
async function getOptions(propertyName) {
  const response = await hubspot.get(`/crm/v3/properties/${CUSTOM_OBJECT_TYPE}/${propertyName}`);
  return response.data.options.filter((option) => !option.hidden);
}

// Fetches all custom properties of the object (not the default hs_ fields),
// with the name property first
async function getCustomProperties() {
  const response = await hubspot.get(`/crm/v3/properties/${CUSTOM_OBJECT_TYPE}`);
  return response.data.results
    .filter((property) => !property.hubspotDefined && !property.hidden)
    .sort((a, b) => (a.name === NAME_PROPERTY ? -1 : b.name === NAME_PROPERTY ? 1 : a.label.localeCompare(b.label)));
}

// Turns a raw HubSpot value into something readable for the table
function formatValue(property, value) {
  if (value === null || value === undefined || value === '') return '';
  if (property.type === 'enumeration') {
    return value
      .split(';')
      .map((v) => (property.options.find((o) => o.value === v) || {}).label || v)
      .join(', ');
  }
  if (property.type === 'date' || property.type === 'datetime') {
    return new Date(value).toLocaleDateString('en-GB');
  }
  return value;
}

// ROUTE 1: homepage with a table of all Rums and all their custom properties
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
    res.status(500).send('Could not fetch the records from HubSpot. Check the terminal for details.');
  }
});

// ROUTE 2: form to add a new rum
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
    res.status(500).send('Could not fetch the form options from HubSpot. Check the terminal for details.');
  }
});

// ROUTE 3: send the form data to HubSpot and redirect to the homepage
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
    res.status(500).send('Could not create the record in HubSpot. Check the terminal for details.');
  }
});

app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}`));
