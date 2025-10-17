const Project = require('../models/Project');
const Bid = require('../models/Bid');
const Company = require('../models/Company');
const aiService = require('../services/aiService');

/**
 * Contractor Marketplace Controller - PAS 4
 * OLX-style bidding system for construction companies
 */

// Post project to marketplace (user creates listing)
exports.postProjectToMarketplace = async (req, res) => {
  try {
    const { projectId, userId, visibility, bidDeadline } = req.body;

    const project = await Project.findById(projectId);
    if (!project || project.userId !== userId) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    // Update project with marketplace settings
    project.marketplace = {
      isListed: true,
      visibility: visibility || 'public', // 'public', 'private', 'verified_only'
      listedAt: new Date(),
      bidDeadline: bidDeadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days default
      viewCount: 0,
      bidCount: 0
    };

    project.status = 'open_for_bids';
    await project.save();

    // Notify relevant companies
    await this.notifyRelevantCompanies(project);

    res.json({
      success: true,
      project: {
        id: project._id,
        marketplace: project.marketplace
      },
      message: 'Proiect postat în marketplace! Firmele vor primi notificare.'
    });

  } catch (error) {
    console.error('Error posting to marketplace:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get marketplace listings (for companies to browse)
exports.getMarketplaceListings = async (req, res) => {
  try {
    const {
      companyId,
      type,        // 'casa', 'renovare', etc.
      location,    // city
      budgetMin,
      budgetMax,
      page = 1,
      limit = 20
    } = req.query;

    // Build query
    const query = {
      'marketplace.isListed': true,
      'marketplace.bidDeadline': { $gte: new Date() },
      status: 'open_for_bids'
    };

    if (type) query.type = type;
    if (location) query['location.city'] = location;
    if (budgetMin || budgetMax) {
      query['budget.max'] = {};
      if (budgetMin) query['budget.max'].$gte = Number(budgetMin);
      if (budgetMax) query['budget.max'].$lte = Number(budgetMax);
    }

    const projects = await Project.find(query)
      .select('-documents -timeline.updates')
      .sort({ 'marketplace.listedAt': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Project.countDocuments(query);

    // Filter out projects company already bid on
    let filteredProjects = projects;
    if (companyId) {
      const existingBids = await Bid.find({ companyId, status: { $in: ['pending', 'accepted'] } })
        .select('projectId');
      const bidProjectIds = existingBids.map(b => b.projectId.toString());
      filteredProjects = projects.filter(p => !bidProjectIds.includes(p._id.toString()));
    }

    res.json({
      success: true,
      projects: filteredProjects,
      pagination: {
        total: count,
        page: Number(page),
        pages: Math.ceil(count / limit)
      }
    });

  } catch (error) {
    console.error('Error getting marketplace listings:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Company submits bid
exports.submitBid = async (req, res) => {
  try {
    const {
      projectId,
      companyId,
      proposal
    } = req.body;

    const project = await Project.findById(projectId);
    if (!project || !project.marketplace?.isListed) {
      return res.status(404).json({ success: false, error: 'Project not found or not open for bids' });
    }

    // Check if bid deadline passed
    if (new Date() > project.marketplace.bidDeadline) {
      return res.status(400).json({ success: false, error: 'Bid deadline has passed' });
    }

    // Check if company already bid
    const existingBid = await Bid.findOne({ projectId, companyId });
    if (existingBid) {
      return res.status(400).json({ success: false, error: 'You have already submitted a bid for this project' });
    }

    // Get company info
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ success: false, error: 'Company not found' });
    }

    // Calculate AI score for bid
    const aiScore = await this.calculateBidScore(project, company, proposal);

    // Create bid
    const bid = new Bid({
      projectId,
      companyId,
      companyName: company.name,
      
      proposal: {
        price: proposal.price,
        currency: proposal.currency || 'RON',
        timeline: proposal.timeline, // weeks
        startDate: proposal.startDate,
        description: proposal.description,
        methodology: proposal.methodology,
        team: proposal.team,
        guaranteeYears: proposal.guaranteeYears || 2,
        
        // Breakdown
        breakdown: {
          materials: proposal.breakdown?.materials || 0,
          labor: proposal.breakdown?.labor || 0,
          permits: proposal.breakdown?.permits || 0,
          other: proposal.breakdown?.other || 0
        }
      },
      
      // Company credentials
      credentials: {
        yearsExperience: company.yearsInBusiness,
        completedProjects: company.projectsCompleted,
        rating: company.rating,
        certifications: company.certifications || [],
        insurance: company.insurance || {},
        references: company.references || []
      },
      
      // Eco score (if applicable)
      ecoScore: proposal.ecoScore || (company.specializations?.includes('eco') ? 90 : 0),
      
      // AI scoring
      aiScore: aiScore,
      aiRecommendation: aiScore >= 85 ? 'highly_recommended' : aiScore >= 70 ? 'recommended' : 'consider',
      
      status: 'pending',
      submittedAt: new Date()
    });

    await bid.save();

    // Update project bid count
    project.marketplace.bidCount += 1;
    await project.save();

    // Notify project owner
    // TODO: Send notification to project owner

    res.json({
      success: true,
      bid: {
        id: bid._id,
        status: bid.status,
        aiScore: bid.aiScore,
        submittedAt: bid.submittedAt
      },
      message: 'Oferta trimisă cu succes! Proprietarul va fi notificat.'
    });

  } catch (error) {
    console.error('Error submitting bid:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get bids for a project (for project owner)
exports.getProjectBids = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { userId } = req.query;

    const project = await Project.findById(projectId);
    if (!project || project.userId !== userId) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    const bids = await Bid.find({ projectId })
      .populate('companyId', 'name logo rating location')
      .sort({ aiScore: -1, submittedAt: 1 }); // Sort by AI score first

    // Calculate top 3 recommendations
    const topBids = bids.slice(0, 3).map((bid, index) => ({
      ...bid.toObject(),
      rank: index + 1,
      badge: index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'
    }));

    res.json({
      success: true,
      bids: bids,
      topRecommendations: topBids,
      stats: {
        total: bids.length,
        pending: bids.filter(b => b.status === 'pending').length,
        averagePrice: bids.reduce((sum, b) => sum + b.proposal.price, 0) / bids.length || 0,
        averageTimeline: bids.reduce((sum, b) => sum + b.proposal.timeline, 0) / bids.length || 0
      }
    });

  } catch (error) {
    console.error('Error getting project bids:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Accept a bid (project owner)
exports.acceptBid = async (req, res) => {
  try {
    const { bidId, projectId, userId } = req.body;

    const project = await Project.findById(projectId);
    if (!project || project.userId !== userId) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    const bid = await Bid.findById(bidId);
    if (!bid || bid.projectId.toString() !== projectId) {
      return res.status(404).json({ success: false, error: 'Bid not found' });
    }

    // Update bid status
    bid.status = 'accepted';
    bid.acceptedAt = new Date();
    await bid.save();

    // Reject other bids
    await Bid.updateMany(
      { projectId, _id: { $ne: bidId }, status: 'pending' },
      { status: 'rejected', rejectedAt: new Date() }
    );

    // Update project
    project.status = 'in_progress';
    project.selectedBid = bidId;
    project.contractor = {
      companyId: bid.companyId,
      companyName: bid.companyName,
      startDate: bid.proposal.startDate,
      estimatedCompletion: new Date(new Date(bid.proposal.startDate).getTime() + bid.proposal.timeline * 7 * 24 * 60 * 60 * 1000)
    };
    project.marketplace.isListed = false;
    await project.save();

    res.json({
      success: true,
      message: 'Oferta acceptată! Firma va fi notificată.',
      project: {
        status: project.status,
        contractor: project.contractor
      }
    });

  } catch (error) {
    console.error('Error accepting bid:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Helper: Calculate AI score for bid
exports.calculateBidScore = async (project, company, proposal) => {
  let score = 50; // Base score

  // Price competitiveness (0-20 points)
  if (project.budget?.max) {
    const priceDiff = (project.budget.max - proposal.price) / project.budget.max;
    if (priceDiff > 0) {
      score += Math.min(20, priceDiff * 100);
    } else if (priceDiff > -0.15) {
      score += 10; // Still reasonable if within 15% over budget
    }
  }

  // Company rating (0-15 points)
  if (company.rating) {
    score += (company.rating / 5) * 15;
  }

  // Experience (0-10 points)
  if (company.yearsInBusiness) {
    score += Math.min(10, company.yearsInBusiness / 2);
  }

  // Completed projects (0-10 points)
  if (company.projectsCompleted) {
    score += Math.min(10, company.projectsCompleted / 10);
  }

  // Timeline reasonableness (0-10 points)
  const areaPerWeek = project.area / proposal.timeline;
  if (areaPerWeek >= 5 && areaPerWeek <= 15) {
    score += 10; // Reasonable pace
  } else if (areaPerWeek >= 3 && areaPerWeek <= 20) {
    score += 5; // Acceptable
  }

  // Certifications (0-5 points)
  if (company.certifications && company.certifications.length > 0) {
    score += Math.min(5, company.certifications.length);
  }

  // Eco-friendly bonus (0-5 points)
  if (proposal.ecoScore && proposal.ecoScore > 70) {
    score += 5;
  }

  // Guarantee years (0-5 points)
  if (proposal.guaranteeYears) {
    score += Math.min(5, proposal.guaranteeYears);
  }

  return Math.min(100, Math.round(score));
};

// Helper: Notify relevant companies
exports.notifyRelevantCompanies = async (project) => {
  try {
    // Find companies that match project criteria
    const query = {
      isVerified: true,
      'specializations': { $in: [project.type] }
    };

    if (project.location?.city) {
      query.$or = [
        { 'serviceAreas': project.location.city },
        { 'location.city': project.location.city }
      ];
    }

    const companies = await Company.find(query).limit(50);

    // TODO: Send actual notifications (email, push, SMS)
    console.log(`📢 Notifying ${companies.length} companies about new project ${project._id}`);

    return companies.length;

  } catch (error) {
    console.error('Error notifying companies:', error);
    return 0;
  }
};

module.exports = exports;
