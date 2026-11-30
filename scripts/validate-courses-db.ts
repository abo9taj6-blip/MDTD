import { getDatabaseStatus, getUnifiedCatalog } from '../src/services/courseDatabase.ts';

const status = getDatabaseStatus();
const catalog = getUnifiedCatalog();

console.log('=== MDTD JSON Database Validation Report ===');
console.log(`Source files detected: ${status.sourceFiles.length > 0 ? status.sourceFiles.join(', ') : '(none)'}`);
console.log(`JSON database records loaded: ${status.jsonDatabaseCount}`);
console.log(`Built-in reference catalog: ${status.baseCatalogCount}`);
console.log(`Total unified catalog courses: ${catalog.length}`);
console.log(`Validation warnings: ${status.warningsCount}`);

if (status.warningsPreview.length > 0) {
  console.log('\nSample warnings:');
  for (const warning of status.warningsPreview) {
    console.log(`- ${warning}`);
  }
}

const categories = new Set(catalog.map((c) => c.category));
const platforms = new Set(catalog.map((c) => c.platform));
console.log(`\nDistinct categories: ${categories.size}`);
console.log(`Distinct platforms: ${platforms.size}`);
