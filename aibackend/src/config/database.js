const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // HARDCODED - Înlocuiește cu connection string-ul TĂU
    const MONGODB_URI = 'mongodb+srv://kroos:npZ6wdwbFe5xmW3i@cluster0.ppvwoup.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
    
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout după 5 secunde
    });
    
    console.log('✅ MongoDB conectat cu succes');
    
  } catch (error) {
    console.error('❌ Eroare conectare MongoDB:', error.message);
    console.error('💡 Sugestie: Încearcă MongoDB local - mai simplu pentru dezvoltare!');
    
    // Nu opri serverul, continuă fără DB pentru testare
    console.log('⚠️  Serverul continuă fără bază de date...');
  }
};

module.exports = connectDB;