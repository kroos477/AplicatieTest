const Conversation = require('../models/Conversation');
const ConstructionPrice = require('../models/ConstructionPrice');
const aiService = require('../services/aiService');

// Streaming chat response with SSE
exports.streamMessage = async (req, res) => {
  try {
    const { userId, message, conversationId } = req.body;

    // Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Find or create conversation
    let conversation = conversationId 
      ? await Conversation.findById(conversationId)
      : new Conversation({ userId, messages: [] });

    // Add user message
    conversation.messages.push({
      role: 'user',
      content: message
    });

    // Check if it's a price query
    const isPriceQuery = await aiService.analyzePriceQuery(message);
    let contextInfo = '';

    if (isPriceQuery) {
      const prices = await ConstructionPrice.find({
        $text: { $search: message }
      }).limit(5);

      if (prices.length > 0) {
        contextInfo = '\n\nPrețuri relevante din baza de date:\n' + 
          prices.map(p => `- ${p.item}: ${p.priceMin}-${p.priceMax} ${p.currency}/${p.unit}`).join('\n');
      }
    }

    // Send conversation ID immediately
    res.write(`data: ${JSON.stringify({ 
      type: 'conversationId', 
      conversationId: conversation._id 
    })}\n\n`);

    let fullResponse = '';

    // Stream AI response
    await aiService.streamChatResponse(
      conversation.messages.map(m => ({ role: m.role, content: m.content })),
      contextInfo,
      (chunk) => {
        fullResponse += chunk;
        res.write(`data: ${JSON.stringify({ 
          type: 'chunk', 
          content: chunk 
        })}\n\n`);
      }
    );

    // Add AI response to conversation
    conversation.messages.push({
      role: 'assistant',
      content: fullResponse
    });

    conversation.updatedAt = new Date();
    await conversation.save();

    // Send completion signal with extracted data
    const extractedData = await aiService.extractProjectData(conversation.messages);
    
    res.write(`data: ${JSON.stringify({ 
      type: 'complete',
      extractedData,
      messageCount: conversation.messages.length
    })}\n\n`);

    res.end();

  } catch (error) {
    console.error('Eroare stream message:', error);
    res.write(`data: ${JSON.stringify({ 
      type: 'error', 
      message: error.message 
    })}\n\n`);
    res.end();
  }
};

// Traditional send message (fallback) - UPDATED FOR MULTIMODAL
exports.sendMessage = async (req, res) => {
  try {
    const { userId, message, conversationId } = req.body;

    // Find or create conversation
    let conversation = conversationId
      ? await Conversation.findById(conversationId)
      : new Conversation({ userId, messages: [] });

    // Detect input type
    const inputType = aiService.detectInputType(message);

    // Process multimodal input dacă e nevoie
    let processedMessage = message;
    if (inputType !== 'text') {
      processedMessage = await aiService.processMultimodalInput(message, inputType);
      console.log(`📱 Procesat ${inputType} input:`, processedMessage);
    }

    // Add user message
    conversation.messages.push({
      role: 'user',
      content: message, // Store original message
      processedContent: processedMessage, // Store processed version
      inputType: inputType
    });

    // Check if it's a price query
    const isPriceQuery = await aiService.analyzePriceQuery(processedMessage);
    let contextInfo = '';

    if (isPriceQuery) {
      const prices = await ConstructionPrice.find({
        $text: { $search: processedMessage }
      }).limit(5);

      if (prices.length > 0) {
        contextInfo = '\n\nPrețuri relevante din baza de date:\n' +
          prices.map(p => `- ${p.item}: ${p.priceMin}-${p.priceMax} ${p.currency}/${p.unit}`).join('\n');
      }
    }

    // Add multimodal context dacă e cazul
    if (inputType !== 'text') {
      contextInfo += `\n\nIMPORTANT: Utilizatorul a folosit ${inputType === 'voice' ? 'VOICE INPUT' : 'PHOTO INPUT'}. `;
      contextInfo += inputType === 'voice'
        ? 'Vorbește natural și confirmă că ai înțeles mesajul vocal.'
        : 'Analizează poza și oferă ajutor specific pentru ce ai detectat.';
    }

    // Get AI response cu multimodal context
    const aiResponse = await aiService.generateMultimodalResponse(
      processedMessage,
      inputType,
      conversation.messages.map(m => ({
        role: m.role,
        content: m.processedContent || m.content
      }))
    );

    // Add AI response
    conversation.messages.push({
      role: 'assistant',
      content: aiResponse,
      inputType: 'text'
    });

    conversation.updatedAt = new Date();
    await conversation.save();

    // Extract project data
    const extractedData = await aiService.extractProjectData(conversation.messages);

    res.json({
      success: true,
      conversationId: conversation._id,
      response: aiResponse,
      extractedData,
      messageCount: conversation.messages.length,
      inputType: inputType
    });

  } catch (error) {
    console.error('Eroare send message:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Regenerate last AI response
exports.regenerateResponse = async (req, res) => {
  try {
    const { conversationId } = req.body;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, error: 'Conversație nu a fost găsită' });
    }

    // Remove last AI message
    if (conversation.messages.length > 0 && 
        conversation.messages[conversation.messages.length - 1].role === 'assistant') {
      conversation.messages.pop();
    }

    // Get new AI response
    const aiResponse = await aiService.getChatResponse(
      conversation.messages.map(m => ({ role: m.role, content: m.content })),
      ''
    );

    // Add new AI response
    conversation.messages.push({
      role: 'assistant',
      content: aiResponse
    });

    conversation.updatedAt = new Date();
    await conversation.save();

    res.json({
      success: true,
      response: aiResponse
    });

  } catch (error) {
    console.error('Eroare regenerate:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get conversations with enhanced metadata
exports.getConversations = async (req, res) => {
  try {
    const { userId } = req.params;
    const { archived, starred } = req.query;

    const query = { userId };
    if (archived !== undefined) query.archived = archived === 'true';
    if (starred !== undefined) query.starred = starred === 'true';

    const conversations = await Conversation.find(query)
      .sort({ updatedAt: -1 })
      .limit(50)
      .select('-messages'); // Don't send full messages, just metadata
    
    res.json({ success: true, conversations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get single conversation with full messages
exports.getConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, error: 'Conversație nu a fost găsită' });
    }

    res.json({ success: true, conversation });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update conversation metadata
exports.updateConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { starred, archived, category } = req.body;

    const updates = {};
    if (starred !== undefined) updates.starred = starred;
    if (archived !== undefined) updates.archived = archived;
    if (category !== undefined) updates.category = category;

    const conversation = await Conversation.findByIdAndUpdate(
      conversationId,
      { $set: updates },
      { new: true }
    );

    if (!conversation) {
      return res.status(404).json({ success: false, error: 'Conversație nu a fost găsită' });
    }

    res.json({ success: true, conversation });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete conversation
exports.deleteConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findByIdAndDelete(conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, error: 'Conversație nu a fost găsită' });
    }

    res.json({ success: true, message: 'Conversație ștearsă' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Search conversations
exports.searchConversations = async (req, res) => {
  try {
    const { userId } = req.params;
    const { query } = req.query;

    const conversations = await Conversation.find({
      userId,
      'messages.content': { $regex: query, $options: 'i' }
    })
      .sort({ updatedAt: -1 })
      .limit(20);

    res.json({ success: true, conversations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Add reaction to message
exports.addReaction = async (req, res) => {
  try {
    const { conversationId, messageIndex, reaction } = req.body;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, error: 'Conversație nu a fost găsită' });
    }

    if (!conversation.messages[messageIndex].reactions) {
      conversation.messages[messageIndex].reactions = [];
    }

    conversation.messages[messageIndex].reactions.push({
      type: reaction,
      timestamp: new Date()
    });

    await conversation.save();

    res.json({ success: true, message: 'Reacție adăugată' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Attach project to conversation
exports.attachProject = async (req, res) => {
  try {
    const { conversationId, projectId } = req.body;

    const conversation = await Conversation.findByIdAndUpdate(
      conversationId,
      { attachedProjectId: projectId },
      { new: true }
    ).populate('attachedProjectId');

    if (!conversation) {
      return res.status(404).json({ success: false, error: 'Conversație nu a fost găsită' });
    }

    res.json({ success: true, conversation, message: 'Proiect atașat cu succes' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Send materials request to Vindem-Ieftin via email
exports.sendMaterialsRequest = async (req, res) => {
  try {
    const { conversationId, userContact } = req.body;
    const vindemIeftinEmailService = require('../services/vindemIeftinEmailService');
    const materialsGenerationService = require('../services/materialsGenerationService');
    const Project = require('../models/Project');

    const conversation = await Conversation.findById(conversationId).populate('attachedProjectId');
    if (!conversation) {
      return res.status(404).json({ success: false, error: 'Conversație nu a fost găsită' });
    }

    const project = conversation.attachedProjectId;
    if (!project) {
      return res.status(400).json({ success: false, error: 'Niciun proiect atașat conversației' });
    }

    // Extract materials from conversation
    const conversationText = conversation.messages
      .filter(m => m.role === 'user')
      .map(m => m.content)
      .join('\n');

    // Generate materials list using AI
    const materialsData = await materialsGenerationService.generateMaterialsList({
      projectType: project.type,
      area: project.technical?.area,
      location: project.location,
      budget: project.budget,
      conversationContext: conversationText
    });

    // Send email to Vindem-Ieftin
    const result = await vindemIeftinEmailService.sendMaterialsRequest(
      project,
      materialsData,
      userContact
    );

    // Send confirmation to user
    await vindemIeftinEmailService.sendUserConfirmation(userContact.email, project.title);

    res.json({ 
      success: true, 
      message: 'Cerere trimisă cu succes către Vindem-Ieftin.ro',
      messageId: result.messageId,
      materialsCount: materialsData.items.length
    });

  } catch (error) {
    console.error('Error sending materials request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
