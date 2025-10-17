// SHOW ROUTES FILE - Afișează conținutul exact
const fs = require('fs');
const path = require('path');

console.log('📄 Conținutul exact din routes/projects.js:\n');
console.log('==========================================\n');

try {
  const routesPath = path.join(__dirname, 'routes', 'projects.js');
  const content = fs.readFileSync(routesPath, 'utf8');
  const lines = content.split('\n');
  
  lines.forEach((line, index) => {
    const lineNum = index + 1;
    const marker = lineNum === 19 ? ' ← LINIA CU EROARE' : '';
    console.log(`${String(lineNum).padStart(3, ' ')}: ${line}${marker}`);
  });
  
  console.log('\n==========================================');
  console.log(`Total lines: ${lines.length}`);
  console.log('==========================================\n');
  
  // Check for problematic patterns
  console.log('🔍 Verificări:');
  const hasDestructuring = content.includes('const {');
  const hasProjectController = content.includes('projectController.');
  
  console.log(`  - Folosește destructuring { }: ${hasDestructuring}`);
  console.log(`  - Folosește projectController.: ${hasProjectController}`);
  
  if (hasDestructuring) {
    console.log('\n⚠️  ATENȚIE: Găsit destructuring în imports!');
    console.log('    Aceasta ar putea fi problema.');
  }
  
} catch (error) {
  console.error('❌ Eroare citire fișier:', error.message);
}