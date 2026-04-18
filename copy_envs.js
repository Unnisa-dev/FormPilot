const fs = require('fs');
['backend', 'frontend', '.'].forEach(dir => {
  if (fs.existsSync(`${dir}/.env.example`)) {
    fs.copyFileSync(`${dir}/.env.example`, `${dir}/.env`);
    console.log(`Copied ${dir}/.env.example to ${dir}/.env`);
  }
});
