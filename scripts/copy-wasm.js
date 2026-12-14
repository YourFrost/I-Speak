// Copie le binaire WebAssembly de sql.js dans public/ (servi à la racine du site web). Fichier non versionné.
const fs = require('fs');
fs.mkdirSync('public', { recursive: true });
fs.copyFileSync('node_modules/sql.js/dist/sql-wasm-browser.wasm', 'public/sql-wasm-browser.wasm');
console.log('sql-wasm-browser.wasm copié dans public/');
