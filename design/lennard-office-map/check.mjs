// Checks that a copy of the Lennard office map demo is intact: its code and data are unchanged, and its
// page still loads them, sizes itself when embedded and links nowhere.
// Usage: node design/lennard-office-map/check.mjs [demo folder]   (defaults to the demo beside this file)
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const demo = resolve(process.argv[2] || join(here, 'demo'));

// The map's code and data are the approved build: they must match byte for byte.
// index.html is checked by what it contains instead, so a font kit can be added to it.
const fixed = {
  'app.js': 'c075082d3443d8cbb346a63147ea37a27ea9a7c65318893c64525783c453105f',
  'styles.css': '8420532d25d7a111564e17a7803532bfdcb08199c1bdfb6f7ef87e9408029bc4',
  'MAP-DATA.md': '1753fb3f86879248f619bdf501ed64f1bd894cfed371258e646fd113679a1634',
  'assets/map-data.js': '8d188661ce829fb458c2b170a1fb923b5fd316928c05ed50a50407ef52aea48a',
  'assets/map-region-ontario-0040d985b0.json':
    '0040d985b0f59f79fb2895262a30c8fc7d1d87012388dc6c3923eb3e3bfe41bb',
  'assets/map-region-ontario-fine-c323568c81.json':
    'c323568c812499fd04da3364e634b261360bcd47eea4baab3a1cf5bdb544beb3',
  'assets/map-region-west-e890e42161.json':
    'e890e42161f4fb6b4c5a01da418a257144c19d352c77ee871334968c81ec1f8a',
  'assets/map-region-west-fine-b0a8d1ccec.json':
    'b0a8d1ccecfcde0f95ae2fc267f91ee64331370b240672b2cb53a478464f4c55',
};

let bad = 0;
const check = (ok, message) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${message}`);
  if (!ok) bad++;
};
// Line endings are normalised first, so a Windows checkout (Git turns LF into CRLF) still matches.
const sha256 = file =>
  createHash('sha256').update(readFileSync(file, 'utf8').replace(/\r\n/g, '\n')).digest('hex');

console.log(`Checking ${demo}\n`);
for (const [file, hash] of Object.entries(fixed)) {
  const path = join(demo, file);
  check(existsSync(path) && sha256(path) === hash, `${file} is the approved file, unchanged`);
}

const pagePath = join(demo, 'index.html');
const page = existsSync(pagePath) ? readFileSync(pagePath, 'utf8') : '';
check(page !== '', 'index.html is present');
for (const file of ['styles.css', 'assets/map-data.js', 'app.js']) {
  check(page.includes(`"${file}"`), `index.html loads ${file} by its relative path`);
}
check(
  page.includes('lennardOfficeMapHeight'),
  'index.html still tells an embedding page its height'
);
// The demo's buttons are meant to go nowhere: no href on the office button or the phone number.
for (const id of ['card-link', 'card-phone']) {
  const tag = page.match(new RegExp(`<a id="${id}"[^>]*>`));
  check(tag && !/href=/.test(tag[0]), `#${id} links nowhere`);
}
for (const credit of [
  'https://www.naturalearthdata.com/',
  'https://www.openstreetmap.org/copyright',
  'MAP-DATA.md',
]) {
  check(page.includes(`href="${credit}"`), `the map credit to ${credit} is still linked`);
}
check(!page.includes('pao2iwr'), "index.html doesn't load Lennard's own font kit");
check(!page.includes('pantheonsite'), 'no Lennard staging address');

console.log(bad ? `\n${bad} problem${bad > 1 ? 's' : ''}` : '\nall clean');
process.exitCode = bad ? 1 : 0;
