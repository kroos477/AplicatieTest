const mongoose = require('mongoose');
const Giveaway = require('./models/Giveaway');

async function updateGiveaways() {
  try {
    await mongoose.connect('mongodb+srv://kroos:Daria123@cluster1.r7kaqp6.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    const result = await Giveaway.updateMany(
      { winnerApproval: { $exists: false } },
      { $set: { winnerApproval: { status: 'pending', feedback: '' } } }
    );

    console.log(`Updated ${result.nModified} giveaways`);
    mongoose.connection.close();
  } catch (error) {
    console.error('Error updating giveaways:', error);
    mongoose.connection.close();
  }
}

updateGiveaways();