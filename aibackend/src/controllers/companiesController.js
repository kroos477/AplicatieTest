const Company = require('../models/Company');
const Bid = require('../models/Bid');
const Project = require('../models/Project');

// GET toate companiile (cu filtre)
exports.getCompanies = async (req, res) => {
  try {
    const {
      type,
      city,
      county,
      minRating,
      verified,
      availability,
      search,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = { isActive: true };

    if (type) filter.type = type;
    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (county) filter['location.county'] = new RegExp(county, 'i');
    if (minRating) filter['rating.average'] = { $gte: parseFloat(minRating) };
    if (verified === 'true') filter.verified = true;
    if (availability) filter.availability = availability;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { 'profile.description': new RegExp(search, 'i') },
        { 'profile.specialties': new RegExp(search, 'i') },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [companies, total] = await Promise.all([
      Company.find(filter)
        .sort({ 'rating.average': -1, verified: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select('-__v'),
      Company.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: companies,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Eroare obținere companii:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// GET companie specific
exports.getCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        error: 'Companie negăsită',
      });
    }

    res.json({
      success: true,
      data: company,
    });
  } catch (error) {
    console.error('Eroare obținere companie:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// GET categorii/tipuri disponibile
exports.getCompanyTypes = async (req, res) => {
  try {
    const types = [
      { id: 'constructor', label: 'Constructor General', icon: '🏗️' },
      { id: 'arhitect', label: 'Arhitect', icon: '📐' },
      { id: 'electrician', label: 'Electrician', icon: '⚡' },
      { id: 'instalator', label: 'Instalator', icon: '🚰' },
      { id: 'zugrav', label: 'Zugrav/Finisaje', icon: '🎨' },
      { id: 'tamplar', label: 'Tâmplar', icon: '🚪' },
      { id: 'altele', label: 'Altele', icon: '🔧' },
    ];

    // Adaugă count pentru fiecare tip
    const typesWithCount = await Promise.all(
      types.map(async (type) => {
        const count = await Company.countDocuments({
          type: type.id,
          isActive: true,
        });
        return { ...type, count };
      })
    );

    res.json({
      success: true,
      data: typesWithCount,
    });
  } catch (error) {
    console.error('Eroare obținere tipuri:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// POST bid pentru proiect
exports.submitBid = async (req, res) => {
  try {
    const { projectId, companyId, pricing, timeline, proposal } = req.body;

    // Verifică dacă proiectul aparține utilizatorului (pentru siguranță)
    const project = await Project.findOne({
      _id: projectId,
      userId: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Proiect negăsit',
      });
    }

    // Verifică dacă există deja un bid de la această companie
    const existingBid = await Bid.findOne({ projectId, companyId });
    if (existingBid) {
      return res.status(400).json({
        success: false,
        error: 'Această companie a ofertat deja pentru proiect',
      });
    }

    const bid = new Bid({
      projectId,
      companyId,
      pricing,
      timeline,
      proposal,
      status: 'pending',
    });

    await bid.save();

    // Update project bids count
    await Project.findByIdAndUpdate(projectId, {
      $inc: { bidsCount: 1 },
    });

    res.status(201).json({
      success: true,
      message: 'Oferta a fost trimisă cu succes!',
      data: bid,
    });
  } catch (error) {
    console.error('Eroare trimitere ofertă:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// GET oferte pentru un proiect
exports.getProjectBids = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Verifică ownership
    const project = await Project.findOne({
      _id: projectId,
      userId: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Proiect negăsit',
      });
    }

    const bids = await Bid.find({ projectId })
      .populate('companyId')
      .sort({ 'pricing.total': 1 }); // Sort by price

    res.json({
      success: true,
      data: bids,
    });
  } catch (error) {
    console.error('Eroare obținere oferte:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// UPDATE bid status (accept/reject)
exports.updateBidStatus = async (req, res) => {
  try {
    const { bidId } = req.params;
    const { status } = req.body;

    const bid = await Bid.findById(bidId).populate('projectId');

    if (!bid) {
      return res.status(404).json({
        success: false,
        error: 'Ofertă negăsită',
      });
    }

    // Verifică ownership
    if (bid.projectId.userId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        error: 'Nu ai permisiunea să modifici această ofertă',
      });
    }

    bid.status = status;
    bid.respondedAt = new Date();

    if (status === 'accepted') {
      // Update project cu firma selectată
      await Project.findByIdAndUpdate(bid.projectId._id, {
        selectedBidId: bidId,
        status: 'execution',
      });

      // Reject all other bids
      await Bid.updateMany(
        { projectId: bid.projectId._id, _id: { $ne: bidId } },
        { status: 'rejected' }
      );
    }

    await bid.save();

    res.json({
      success: true,
      message: `Oferta a fost ${status === 'accepted' ? 'acceptată' : 'respinsă'}`,
      data: bid,
    });
  } catch (error) {
    console.error('Eroare actualizare ofertă:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = exports;