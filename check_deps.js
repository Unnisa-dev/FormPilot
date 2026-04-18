const fs = require('fs');
console.log('Frontend:', fs.existsSync('frontend/node_modules') ? 'Installed' : 'Missing');
console.log('Backend:', fs.existsSync('backend/node_modules') ? 'Installed' : 'Missing');
