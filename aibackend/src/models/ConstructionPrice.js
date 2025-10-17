const mongoose = require('mongoose');

const priceSchema = new mongoose.Schema({
  item: { type: String, required: true }, // ex: "cărămidă", "ciment"
  unit: { type: String, required: true }, // ex: "m²", "kg", "bucată"
  priceMin: { type: Number, required: true },
  priceMax: { type: Number, required: true },
  currency: { type: String, default: 'RON' },
  region: { type: String }, // ex: "București", "Cluj"
  description: String,
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ConstructionPrice', priceSchema);