require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const chatRoutes = require('./routes/chat');
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const materialsRoutes = require('./routes/materials');
const companiesRoutes = require('./routes/companies');
const wizardRoutes = require('./routes/wizard'); // NOU - Wizard pentru 6 pași
const marketplaceRoutes = require('./routes/marketplace'); // NOU - Marketplace OLX-style
const materialsRequestsRoutes = require('./routes/materialsRequests'); // NOU - In-app Vindem-Ieftin
const { seedCompanies } = require('./services/companySeedService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Conectare MongoDB
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/materials', materialsRoutes);
app.use('/api/companies', companiesRoutes);
app.use('/api/wizard', wizardRoutes); // NOU - Wizard routes
app.use('/api/marketplace', marketplaceRoutes); // NOU - Marketplace routes
app.use('/api/materials-requests', materialsRequestsRoutes); // NOU - Materials Requests


app.get('/', (req, res) => {
  res.json({ 
    message: 'BuildSmart AI 4.0 API',
    version: '2.0.0',
    status: 'running',
    endpoints: {
      auth: '/api/auth',
      chat: '/api/chat',
      projects: '/api/projects',
      materials: '/api/materials',
      companies: '/api/companies',
      wizard: '/api/wizard', // NOU
      marketplace: '/api/marketplace', // NOU
      materialsRequests: '/api/materials-requests' // NOU
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date(),
    features: {
      chatAI: 'enabled',
      streaming: 'enabled',
      wizard: 'enabled',
      marketplace: 'enabled',
      vindemIeftin: 'ready',
      documentGeneration: 'enabled'
    }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({ 
    success: false, 
    error: err.message || 'Ceva nu a mers bine!' 
  });
});

app.listen(PORT, () => {
  console.log(`🚀 BuildSmart AI 4.0 - Server pornit pe portul ${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}`);
  console.log(`🔐 Auth: http://localhost:${PORT}/api/auth`);
  console.log(`💬 Chat: http://localhost:${PORT}/api/chat`);
  console.log(`🏗️ Wizard: http://localhost:${PORT}/api/wizard`);
  console.log(`🏪 Marketplace: http://localhost:${PORT}/api/marketplace`);
  console.log(`📋 Projects: http://localhost:${PORT}/api/projects`);
  console.log(`🛒 Materials: http://localhost:${PORT}/api/materials`);
  console.log(`🏢 Companies: http://localhost:${PORT}/api/companies`);
  console.log(`\n✨ Funcționalități Active:`);
  console.log(`   • Chat AI cu streaming`);
  console.log(`   • Wizard 6 pași`);
  console.log(`   • Marketplace OLX-style bidding`);
  console.log(`   • AI Document Generation`);
  console.log(`   • Vindem-Ieftin.ro integration`);
  console.log(`   • PNRR funding checker`);
  console.log(`   • OUG 31/2025 auto-approval`);
});
