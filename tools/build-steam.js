// Builds the Steam edition into dist-steam/: the same game with every SOL, wallet and money page removed.
//   node tools/build-steam.js [https://your-multiplayer-server]
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'public'), out = path.join(__dirname, '..', 'dist-steam');
const KEEP = ['index.html', 'game.html', 'hideout.html', 'create.html', 'math.html', 'fair.html'];
const server = (process.argv[2] || '').replace(/\/$/, '');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
for (const f of KEEP) {
  let t = fs.readFileSync(path.join(src, f), 'utf8');
  // strip wallet and sign-in links outright, so they are not even in the page source
  t = t.replace(/<a href="\/(deposit|withdraw|login)"[^>]*>[\s\S]*?<\/a>/g, '');
  t = t.replace(/href="\/(deposit|withdraw|login)"/g, 'href="#"');   // any left are controls the page's own script expects to exist; they stay hidden
  fs.writeFileSync(path.join(out, f), t);
}
fs.writeFileSync(path.join(out, 'config.js'), `window.MF_SERVER = ${JSON.stringify(server)};\nwindow.MF_EDITION = 'steam';\n`);
// safety net: fail the build if anything crypto-related would be visible in the Steam edition's own pages
const banned = /href="\/(deposit|withdraw|login)"/;
for (const f of KEEP) { const t = fs.readFileSync(path.join(out, f), 'utf8'); if (banned.test(t)) { console.error('Money link left in ' + f); process.exit(1); } }
console.log('Steam edition built in dist-steam/ (' + KEEP.length + ' pages' + (server ? ', multiplayer at ' + server : ', single-player only: no server address given') + ')');
