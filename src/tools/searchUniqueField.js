const fs = require('fs');
const path = require('path');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/nutritions.json'), 'utf8'));
// Default: Collection area. Optional nested field path (dot-separated).
const field = process.argv[2] || 'collection_information.Collection area';
const uniqueFields = [...new Set(data.map(item => field.split('.').reduce((value, key) => value?.[key], item)))];
console.log(uniqueFields);
