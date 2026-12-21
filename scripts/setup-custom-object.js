// Eenmalig setup-script: maakt het Pokémon custom object aan in HubSpot,
// met drie properties, een associatie met Contacts en drie voorbeeldrecords.
//
// Gebruik: zet PRIVATE_APP_ACCESS in .env en draai `npm run setup`.

require('dotenv').config();
const axios = require('axios');

const TOKEN = process.env.PRIVATE_APP_ACCESS;
if (!TOKEN) {
  console.error('PRIVATE_APP_ACCESS ontbreekt in .env');
  process.exit(1);
}

const hubspot = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    'Content-Type': 'application/json',
  },
});

const POKEMON_TYPES = [
  'Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground',
  'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy',
];

const schema = {
  name: 'pokemon',
  labels: { singular: 'Pokémon', plural: 'Pokémons' },
  primaryDisplayProperty: 'name',
  requiredProperties: ['name'],
  searchableProperties: ['name', 'pokemon_type'],
  secondaryDisplayProperties: ['pokemon_type', 'level'],
  properties: [
    { name: 'name', label: 'Name', type: 'string', fieldType: 'text' },
    {
      name: 'pokemon_type',
      label: 'Type',
      type: 'enumeration',
      fieldType: 'select',
      options: POKEMON_TYPES.map((t, i) => ({ label: t, value: t.toLowerCase(), displayOrder: i })),
    },
    { name: 'level', label: 'Level', type: 'number', fieldType: 'number' },
  ],
  associatedObjects: ['CONTACT'],
};

const sampleRecords = [
  { name: 'Pikachu', pokemon_type: 'electric', level: '25' },
  { name: 'Charmander', pokemon_type: 'fire', level: '12' },
  { name: 'Bulbasaur', pokemon_type: 'grass', level: '9' },
];

async function getOrCreateSchema() {
  try {
    const res = await hubspot.post('/crm/v3/schemas', schema);
    console.log('Custom object aangemaakt.');
    return res.data;
  } catch (err) {
    // 409 = bestaat al; dan zoeken we hem op.
    if (err.response && err.response.status === 409) {
      console.log('Custom object bestond al, ik gebruik de bestaande.');
      const res = await hubspot.get('/crm/v3/schemas');
      const existing = res.data.results.find((s) => s.name === schema.name);
      if (existing) return existing;
    }
    throw err;
  }
}

async function main() {
  const objectSchema = await getOrCreateSchema();
  const objectTypeId = objectSchema.objectTypeId;

  for (const properties of sampleRecords) {
    await hubspot.post(`/crm/v3/objects/${objectTypeId}`, { properties });
    console.log(`Record aangemaakt: ${properties.name}`);
  }

  // fullyQualifiedName ziet eruit als p<portalId>_pokemon
  const portalId = (objectSchema.fullyQualifiedName || '').match(/^p(\d+)_/)?.[1] || '<account-id>';

  console.log('\nKlaar! Zet deze regel in je .env:');
  console.log(`CUSTOM_OBJECT_TYPE=${objectTypeId}`);
  console.log('\nEn deze link in de README:');
  console.log(`https://app.hubspot.com/contacts/${portalId}/objects/${objectTypeId}/views/all/list`);
}

main().catch((err) => {
  console.error('Er ging iets mis:', err.response ? err.response.data : err.message);
  process.exit(1);
});
