// DEBUG SCRIPT - Verifică ce primește Express în routes
// Salvează ca: E:\AplicatieTest\aibackend\src\debug-routes.js
// Rulează: node debug-routes.js

console.log('🔍 DEBUG: Verificare imports și exports\n');

console.log('========================================');
console.log('1️⃣ Testing: controllers/projectController.js');
console.log('========================================\n');

try {
  const projectController = require('./controllers/projectController');
  
  console.log('Type of projectController:', typeof projectController);
  console.log('Is it an object?', typeof projectController === 'object');
  console.log('Keys in projectController:', Object.keys(projectController));
  console.log('');
  
  // Check each function
  const expectedFunctions = [
    'createProject',
    'getUserProjects', 
    'getProject',
    'updateProject',
    'deleteProject',
    'generateDocuments',
    'getProjectStatus'
  ];
  
  console.log('Checking each function:');
  expectedFunctions.forEach(fnName => {
    const fn = projectController[fnName];
    console.log(`  ${fnName}:`);
    console.log(`    - exists: ${fn !== undefined}`);
    console.log(`    - type: ${typeof fn}`);
    console.log(`    - is function: ${typeof fn === 'function'}`);
  });
  
} catch (error) {
  console.error('❌ ERROR loading projectController:', error.message);
  console.error('Stack:', error.stack);
}

console.log('\n========================================');
console.log('2️⃣ Testing: middleware/auth.js');
console.log('========================================\n');

try {
  const auth = require('./middleware/auth');
  
  console.log('Type of auth:', typeof auth);
  console.log('Is it a function?', typeof auth === 'function');
  
  if (typeof auth === 'object') {
    console.log('⚠️  AUTH IS AN OBJECT! Should be a function!');
    console.log('Keys:', Object.keys(auth));
  }
  
} catch (error) {
  console.error('❌ ERROR loading auth:', error.message);
  console.error('Stack:', error.stack);
}

console.log('\n========================================');
console.log('3️⃣ Testing: routes/projects.js import logic');
console.log('========================================\n');

try {
  // Simulate what happens in routes/projects.js
  const auth = require('./middleware/auth');
  const projectController = require('./controllers/projectController');
  
  console.log('Simulating routes setup...\n');
  
  // Check each route handler
  const routes = [
    { method: 'POST', path: '/', handler: projectController.createProject },
    { method: 'GET', path: '/', handler: projectController.getUserProjects },
    { method: 'GET', path: '/:id', handler: projectController.getProject },
    { method: 'PUT', path: '/:id', handler: projectController.updateProject },
    { method: 'DELETE', path: '/:id', handler: projectController.deleteProject },
    { method: 'POST', path: '/:id/documents', handler: projectController.generateDocuments },
    { method: 'GET', path: '/:id/status', handler: projectController.getProjectStatus }
  ];
  
  let hasErrors = false;
  routes.forEach((route, index) => {
    const lineNumber = 10 + index; // Approximate line numbers
    console.log(`Line ${lineNumber}: router.${route.method.toLowerCase()}('${route.path}', auth, handler)`);
    console.log(`  - auth type: ${typeof auth}`);
    console.log(`  - auth is function: ${typeof auth === 'function'}`);
    console.log(`  - handler type: ${typeof route.handler}`);
    console.log(`  - handler is function: ${typeof route.handler === 'function'}`);
    
    if (typeof auth !== 'function') {
      console.log('  ❌ AUTH IS NOT A FUNCTION!');
      hasErrors = true;
    }
    if (typeof route.handler !== 'function') {
      console.log(`  ❌ HANDLER IS NOT A FUNCTION!`);
      hasErrors = true;
    }
    if (typeof auth === 'function' && typeof route.handler === 'function') {
      console.log('  ✅ Both are functions - should work!');
    }
    console.log('');
  });
  
  if (hasErrors) {
    console.log('❌ FOUND ERRORS IN ROUTE SETUP!');
  } else {
    console.log('✅ All routes should work correctly!');
  }
  
} catch (error) {
  console.error('❌ ERROR in routes simulation:', error.message);
  console.error('Stack:', error.stack);
}

console.log('\n========================================');
console.log('4️⃣ File Contents Check');
console.log('========================================\n');

const fs = require('fs');
const path = require('path');

try {
  console.log('Last 5 lines of projectController.js:');
  const controllerPath = path.join(__dirname, 'controllers', 'projectController.js');
  const controllerContent = fs.readFileSync(controllerPath, 'utf8');
  const controllerLines = controllerContent.split('\n');
  const lastLines = controllerLines.slice(-10);
  lastLines.forEach((line, i) => {
    console.log(`  ${controllerLines.length - 10 + i}: ${line}`);
  });
} catch (error) {
  console.error('Could not read projectController.js:', error.message);
}

console.log('\n');

try {
  console.log('Last 5 lines of auth.js:');
  const authPath = path.join(__dirname, 'middleware', 'auth.js');
  const authContent = fs.readFileSync(authPath, 'utf8');
  const authLines = authContent.split('\n');
  const lastLines = authLines.slice(-5);
  lastLines.forEach((line, i) => {
    console.log(`  ${authLines.length - 5 + i}: ${line}`);
  });
} catch (error) {
  console.error('Could not read auth.js:', error.message);
}

console.log('\n========================================');
console.log('DONE! Check the output above.');
console.log('========================================\n');