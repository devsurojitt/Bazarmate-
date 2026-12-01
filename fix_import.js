import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  "import { \n  Scale,",
  "import { \n  CloudOff,\n  Scale,"
);

fs.writeFileSync('src/App.tsx', content);
console.log("Fixed import");
