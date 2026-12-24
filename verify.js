const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const context = {window:{}};
vm.runInNewContext(fs.readFileSync(__dirname + '/content.js','utf8'),context);
const {BOOKS,COPY} = context.window;
const html = fs.readFileSync(__dirname + '/index.html','utf8');
assert.strictEqual(BOOKS.length,7,'The catalog must contain all seven requested books');
assert.strictEqual(new Set(BOOKS.map(book=>book.id)).size,7,'Book IDs must be unique');
for (const book of BOOKS) {
  for (const language of ['en','es']) assert(book.description[language].length > 60,`${book.id}: missing ${language} description`);
  assert(/^https:\/\/www\.amazon\.com\/dp\/[A-Z0-9]{10}$/.test(book.amazon),`${book.id}: Amazon must use a direct product link`);
  assert(/^https:\/\//.test(book.cover),`${book.id}: missing cover`);
  assert(/^\d{13}$/.test(book.isbn),`${book.id}: missing ISBN`);
  if (book.publisher) assert(book.publisher.includes('xlibris.com/en/bookstore/bookdetails/'),`${book.id}: expected a direct publisher link`);
}
assert.deepStrictEqual(Object.keys(COPY.en).sort(),Object.keys(COPY.es).sort(),'Both languages must have matching UI translations');
for (const match of html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) {
  for (const language of ['en','es']) assert(COPY[language][match[1]],`Missing ${language} translation for ${match[1]}`);
}
const ids = new Set(Array.from(html.matchAll(/\bid="([^"]+)"/g),match=>match[1]));
for (const match of html.matchAll(/href="#([^"]+)"/g)) assert(ids.has(match[1]),`Broken anchor: ${match[1]}`);
assert(!/paypal\.com|client-id=|Buy now with PayPal/i.test(html + fs.readFileSync(__dirname + '/app.js','utf8')),'Version 1 must not expose payment processing');
console.log('Verified: 7 books, direct Amazon links, publisher destinations, bilingual copy, section navigation, and no active payments.');
