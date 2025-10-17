const MaterialsRequest = require('../models/MaterialsRequest');
const Conversation = require('../models/Conversation');
const Project = require('../models/Project');
const User = require('../models/User');
const materialsGenerationService = require('../services/materialsGenerationService');

// Create materials request (from chat or project)
exports.createRequest = async (req, res) => {
  try {
    const { userId, projectId, conversationId, userContact, notes, source } = req.body;

    // Get project
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Proiect negăsit' });
    }

    // Get conversation context if provided
    let conversationContext = '';
    if (conversationId) {
      const conversation = await Conversation.findById(conversationId);
      if (conversation) {
        conversationContext = conversation.messages
          .filter(m => m.role === 'user')
          .map(m => m.content)
          .join('\n');
      }
    }

    // Generate materials list using AI
    const materialsData = await materialsGenerationService.generateMaterialsList({
      projectType: project.type,
      area: project.technical?.area,
      location: project.location,
      budget: project.budget,
      conversationContext
    });

    // Generate unique request number
    const requestNumber = await MaterialsRequest.generateRequestNumber();

    // Create request
    const request = new MaterialsRequest({
      userId,
      projectId,
      conversationId,
      requestNumber,
      userContact,
      materials: materialsData.items,
      userNotes: notes,
      source: source || 'chat',
      status: 'pending'
    });

    await request.save();

    // Populate references
    await request.populate(['userId', 'projectId']);

    console.log('✅ Materials request created:', requestNumber);

    res.json({
      success: true,
      request,
      message: `Cerere ${requestNumber} creată cu succes. Vindem-Ieftin va răspunde în 24-48h.`
    });

  } catch (error) {
    console.error('❌ Error creating materials request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get user's materials requests
exports.getUserRequests = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, limit = 50 } = req.query;

    const query = { userId };
    if (status) query.status = status;

    const requests = await MaterialsRequest.find(query)
      .populate('projectId', 'title type location')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, requests });

  } catch (error) {
    console.error('❌ Error fetching user requests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get single request details
exports.getRequestDetails = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await MaterialsRequest.findById(requestId)
      .populate('userId', 'name email phone')
      .populate('projectId')
      .populate('conversationId');

    if (!request) {
      return res.status(404).json({ success: false, error: 'Cerere negăsită' });
    }

    res.json({ success: true, request });

  } catch (error) {
    console.error('❌ Error fetching request details:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get all pending requests (for Vindem-Ieftin dashboard)
exports.getPendingRequests = async (req, res) => {
  try {
    const { limit = 100 } = req.query;

    const requests = await MaterialsRequest.find({
      status: { $in: ['pending', 'reviewing'] }
    })
      .populate('userId', 'name email phone')
      .populate('projectId', 'title type location technical budget')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, requests, count: requests.length });

  } catch (error) {
    console.error('❌ Error fetching pending requests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Mark request as viewed (by Vindem-Ieftin)
exports.markAsViewed = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await MaterialsRequest.findByIdAndUpdate(
      requestId,
      {
        viewedByVindem: true,
        viewedAt: new Date(),
        status: 'reviewing'
      },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ success: false, error: 'Cerere negăsită' });
    }

    res.json({ success: true, request });

  } catch (error) {
    console.error('❌ Error marking as viewed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Submit offer (by Vindem-Ieftin)
exports.submitOffer = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { materials, subtotal, commission, platformFee, tax, deliveryFee, total, validUntil, notes, respondedBy } = req.body;

    const request = await MaterialsRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Cerere negăsită' });
    }

    if (request.status === 'accepted' || request.status === 'completed') {
      return res.status(400).json({ success: false, error: 'Cererea a fost deja acceptată' });
    }

    // Add offer to request
    await request.addOffer({
      materials,
      subtotal,
      commission: commission || (subtotal * 0.06), // 6% default
      platformFee: platformFee || 0,
      tax: tax || 0,
      deliveryFee: deliveryFee || 0,
      total,
      validUntil: validUntil || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days default
      notes,
      respondedAt: new Date(),
      respondedBy
    });

    // Populate for response
    await request.populate(['userId', 'projectId']);

    // TODO: Send push notification to user
    console.log('✅ Offer submitted for request:', request.requestNumber);

    res.json({
      success: true,
      request,
      message: 'Ofertă trimisă cu succes către client'
    });

  } catch (error) {
    console.error('❌ Error submitting offer:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Accept offer (by user)
exports.acceptOffer = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { notes } = req.body;

    const request = await MaterialsRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Cerere negăsită' });
    }

    if (!request.vindemIeftinOffer) {
      return res.status(400).json({ success: false, error: 'Nu există ofertă pentru această cerere' });
    }

    // Check if offer is still valid
    if (request.vindemIeftinOffer.validUntil < new Date()) {
      return res.status(400).json({ success: false, error: 'Oferta a expirat' });
    }

    await request.acceptOffer();

    if (notes) {
      request.userNotes = (request.userNotes || '') + `\nAcceptance notes: ${notes}`;
      await request.save();
    }

    // Populate for response
    await request.populate(['userId', 'projectId']);

    // TODO: Send notification to Vindem-Ieftin
    // TODO: Create order/invoice
    console.log('✅ Offer accepted for request:', request.requestNumber);

    res.json({
      success: true,
      request,
      message: 'Ofertă acceptată! Vindem-Ieftin va procesa comanda.'
    });

  } catch (error) {
    console.error('❌ Error accepting offer:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Reject offer (by user)
exports.rejectOffer = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { reason } = req.body;

    const request = await MaterialsRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Cerere negăsită' });
    }

    await request.rejectOffer(reason || 'Nu specific');

    // Populate for response
    await request.populate(['userId', 'projectId']);

    // TODO: Send notification to Vindem-Ieftin
    console.log('✅ Offer rejected for request:', request.requestNumber);

    res.json({
      success: true,
      request,
      message: 'Ofertă respinsă. Poți cere o nouă ofertă.'
    });

  } catch (error) {
    console.error('❌ Error rejecting offer:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update request status
exports.updateStatus = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, notes } = req.body;

    const request = await MaterialsRequest.findByIdAndUpdate(
      requestId,
      {
        status,
        $set: notes ? { internalNotes: notes } : {}
      },
      { new: true }
    ).populate(['userId', 'projectId']);

    if (!request) {
      return res.status(404).json({ success: false, error: 'Cerere negăsită' });
    }

    res.json({ success: true, request });

  } catch (error) {
    console.error('❌ Error updating status:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get statistics (for admin/Vindem-Ieftin dashboard)
exports.getStatistics = async (req, res) => {
  try {
    const stats = await MaterialsRequest.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalValue: { $sum: '$totalEstimatedCost' }
        }
      }
    ]);

    const totalRequests = await MaterialsRequest.countDocuments();
    const averageResponseTime = await MaterialsRequest.aggregate([
      {
        $match: { quotedAt: { $exists: true } }
      },
      {
        $project: {
          responseTime: {
            $subtract: ['$quotedAt', '$submittedAt']
          }
        }
      },
      {
        $group: {
          _id: null,
          avgResponseTime: { $avg: '$responseTime' }
        }
      }
    ]);

    res.json({
      success: true,
      statistics: {
        byStatus: stats,
        totalRequests,
        averageResponseTimeHours: averageResponseTime[0]?.avgResponseTime 
          ? Math.round(averageResponseTime[0].avgResponseTime / (1000 * 60 * 60)) 
          : 0
      }
    });

  } catch (error) {
    console.error('❌ Error fetching statistics:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete request
exports.deleteRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await MaterialsRequest.findByIdAndDelete(requestId);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Cerere negăsită' });
    }

    res.json({ success: true, message: 'Cerere ștearsă' });

  } catch (error) {
    console.error('❌ Error deleting request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
