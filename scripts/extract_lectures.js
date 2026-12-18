import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');
const folder = path.resolve('lecture_review/lectures');

for (const file of fs.readdirSync(folder).filter((name) => name.endsWith('.pdf')).sort()) {
  const parser = new pdf.PDFParse({ data: fs.readFileSync(path.join(folder, file)) });
  const result = await parser.getText();
  const data = { text: result.text, numpages: result.total };
  const text = data.text.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n');
  fs.writeFileSync(path.join(folder, file.replace(/\.pdf$/, '.txt')), text);
  console.log(`\n===== ${file} (${data.numpages} pages) =====`);
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);
  const relevant = lines.filter((line) => /sort|heap|binary|search|hash|tree|BST|merge|divide|complex|priority|queue|collision|probing|open addressing|chaining/i.test(line));
  console.log(relevant.slice(0, 260).join('\n'));
}
