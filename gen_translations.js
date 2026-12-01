import fs from 'fs';

let file = fs.readFileSync('src/translations.ts', 'utf8');

const newLanguageType = "export type LanguageCode = 'en' | 'bn' | 'hi' | 'es' | 'fr' | 'ar' | 'zh' | 'pt' | 'ru';";
file = file.replace(/export type LanguageCode = '[^']+';/g, newLanguageType);
file = file.replace(/export type LanguageCode = 'en' \| 'bn' \| 'hi';/g, newLanguageType);

fs.writeFileSync('src/translations.ts', file);
console.log("Replaced LanguageCode");
