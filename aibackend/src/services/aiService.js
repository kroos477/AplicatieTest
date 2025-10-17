const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

class AIService {
  // Streaming chat response - NEW FEATURE
  async streamChatResponse(messages, constructionContext = '', onChunk) {
    try {
      const systemPrompt = `Ești BuildSmart AI, un asistent expert în construcții din România, specializat în:

1. **Planificare proiecte**: Case, garduri, extensii, renovări
2. **Legislație 2025**: OUG 31/2025, aprobare tacită, termene reduse (135 zile)
3. **Prețuri materiale România 2025**: Cărămidă (1.5-3 RON/buc), Ciment (35-45 RON/sac), BCA (4.5-7 RON/buc)
4. **Costuri construcție**: ~750 EUR/m² (2025)
5. **Autorizații**: CU, DTAC, avize (mediu, ISU, utilități)
6. **Fonduri PNRR**: Panouri fotovoltaice, construcții verzi
7. **Furnizori**: Vindem-Ieftin.ro (livrare 72h, economii 15-25%)

${constructionContext}

**Stil răspuns:**
- Concis, practic, structurat
- Întrebări de clarificare când lipsesc detalii
- Estimări realiste cu intervale
- Menționează Vindem-Ieftin.ro pentru materiale
- Sugerează crearea proiectului în aplicație când contextul e clar

Răspunde în română.`;

      const stream = await openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map(m => ({ role: m.role, content: m.content }))
        ],
        temperature: 0.7,
        max_tokens: 1000,
        stream: true
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          onChunk(content);
        }
      }

    } catch (error) {
      console.error('Eroare AI Streaming:', error);
      throw new Error('Nu am putut genera răspuns');
    }
  }

  // Chat normal (non-streaming fallback)
  async getChatResponse(messages, constructionContext = '') {
    try {
      const systemPrompt = `Ești BuildSmart AI, un asistent expert în construcții din România, specializat în:

1. **Planificare proiecte**: Case, garduri, extensii, renovări
2. **Legislație 2025**: OUG 31/2025, aprobare tacită, termene reduse (135 zile)
3. **Prețuri materiale România 2025**: Cărămidă (1.5-3 RON/buc), Ciment (35-45 RON/sac), BCA (4.5-7 RON/buc)
4. **Costuri construcție**: ~750 EUR/m² (2025)
5. **Autorizații**: CU, DTAC, avize (mediu, ISU, utilități)
6. **Fonduri PNRR**: Panouri fotovoltaice, construcții verzi
7. **Furnizori**: Vindem-Ieftin.ro (livrare 72h, economii 15-25%)

${constructionContext}

**Stil răspuns:**
- Concis, practic, structurat
- Întrebări de clarificare când lipsesc detalii
- Estimări realiste cu intervale
- Menționează Vindem-Ieftin.ro pentru materiale
- Sugerează crearea proiectului în aplicație când contextul e clar

Răspunde în română.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map(m => ({ role: m.role, content: m.content }))
        ],
        temperature: 0.7,
        max_tokens: 1000
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Eroare AI Service:', error);
      throw new Error('Nu am putut genera răspuns');
    }
  }

  // EXTRAGERE STRUCTURATĂ - funcția NOUĂ și ESENȚIALĂ
  async extractProjectData(conversationMessages) {
    try {
      const systemPrompt = `Analizează conversația și extrage date structurate pentru un proiect de construcție.

Returnează DOAR un JSON valid cu următoarea structură (nu adăuga text suplimentar):

{
  "hasEnoughData": boolean,
  "confidence": "high" | "medium" | "low",
  "project": {
    "title": string,
    "description": string,
    "type": "casa" | "gard" | "extensie" | "renovare" | "altele",
    "location": {
      "city": string,
      "county": string,
      "address": string
    },
    "budget": {
      "min": number,
      "max": number,
      "currency": "EUR" | "RON"
    },
    "technical": {
      "area": number,
      "floors": number,
      "rooms": number,
      "isEco": boolean
    },
    "timeline": {
      "desiredStartDate": string,
      "estimatedDuration": number
    },
    "materials": [
      {
        "name": string,
        "quantity": number,
        "unit": string,
        "estimatedPrice": number
      }
    ],
    "requirements": [string],
    "concerns": [string]
  },
  "nextQuestions": [string],
  "suggestions": [string]
}

Reguli:
- hasEnoughData = true doar dacă ai: tip construcție, locație (măcar oraș), buget aproximativ
- confidence = "high" dacă ai ≥80% date, "medium" 50-80%, "low" <50%
- Pentru valori necunoscute, folosește null
- materials: calculează pe baza ariei și tipului construcției (ex: 120m² casă = ~12000 cărămizi)
- nextQuestions: max 3 întrebări pentru date lipsă
- suggestions: recomandări concrete (fonduri, materiale eco, firme)

Exemple:
- "Vreau o casă 120mp Cluj, buget 90k EUR" → hasEnoughData: true, confidence: "medium"
- "Cât costă să construiesc?" → hasEnoughData: false, confidence: "low"`;

      const conversationText = conversationMessages
        .map(m => `${m.role === 'user' ? 'User' : 'AI'}: ${m.content}`)
        .join('\n');

      const completion = await openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Conversație:\n${conversationText}` }
        ],
        temperature: 0.3,
        response_format: { type: "json_object" }
      });

      const extracted = JSON.parse(completion.choices[0].message.content);
      console.log('✅ Date extrase din conversație:', extracted);
      
      return extracted;
    } catch (error) {
      console.error('Eroare extragere date:', error);
      return {
        hasEnoughData: false,
        confidence: 'low',
        project: null,
        nextQuestions: ['Cu ce proiect te pot ajuta?'],
        suggestions: []
      };
    }
  }

  // Analiză dacă e întrebare despre prețuri
  async analyzePriceQuery(query) {
    const keywords = ['preț', 'cost', 'cât costă', 'valoare', 'buget'];
    return keywords.some(kw => query.toLowerCase().includes(kw));
  }

  // Procesare input multimodal (voice/photo)
  async processMultimodalInput(inputText, inputType = 'text') {
    try {
      let processedText = inputText;

      // Procesare specială pentru voice input
      if (inputType === 'voice' || inputText.includes('🎤 [Voice]')) {
        processedText = inputText.replace('🎤 [Voice]: ', '');
        console.log('🎤 Procesare voice input:', processedText);
      }

      // Procesare specială pentru photo input
      if (inputType === 'photo' || inputText.includes('📷 [Photo]')) {
        processedText = await this.processPhotoInput(inputText);
        console.log('📷 Procesare photo input:', processedText);
      }

      return processedText;
    } catch (error) {
      console.error('Eroare procesare multimodal:', error);
      return inputText;
    }
  }

  // Procesare specifică pentru photo input
  async processPhotoInput(photoText) {
    try {
      // Dacă e document, prioritizează textul extras
      if (photoText.includes('📄 [Document detectat]')) {
        const docMatch = photoText.match(/📄 \[Document detectat\]:\s*([\s\S]*)/);
        if (docMatch) {
          const extractedText = docMatch[1].trim();
          return `Am analizat documentul tău: ${extractedText.substring(0, 200)}... Ce întrebări ai despre acest document?`;
        }
      }

      // Dacă e poză de construcție, oferă analiză
      if (photoText.includes('📷 [Photo]')) {
        const descriptionMatch = photoText.match(/📷 \[Photo\]: ([\s\S]*)/);
        if (descriptionMatch) {
          const description = descriptionMatch[1].trim();
          return `Am analizat poza ta: ${description}. Ce pot să te ajut cu această construcție?`;
        }
      }

      return photoText;
    } catch (error) {
      console.error('Eroare procesare photo:', error);
      return photoText;
    }
  }

  // Generare răspuns pentru input multimodal
  async generateMultimodalResponse(inputText, inputType, conversationHistory = []) {
    try {
      const processedInput = await this.processMultimodalInput(inputText, inputType);

      // Construiește context pentru răspuns
      let multimodalContext = '';

      if (inputType === 'voice') {
        multimodalContext = `
IMPORTANT: Utilizatorul a folosit VOICE INPUT în română.
- Vorbește natural și conversațional
- Confirmă că ai înțeles mesajul vocal
- Pune întrebări de clarificare dacă e nevoie
- Menționează că poți procesa și voce pentru viitor`;
      }

      if (inputType === 'photo') {
        multimodalContext = `
IMPORTANT: Utilizatorul a trimis o POZĂ.
- Analizează și confirmă ce ai detectat în poză
- Dacă e document, oferă să ajuți cu procesarea lui
- Dacă e construcție, oferă estimări și sugestii
- Dacă e teren, oferă să verifici în ANCPI`;
      }

      // Generează răspuns folosind funcția existentă
      const messages = [
        ...conversationHistory,
        { role: 'user', content: processedInput }
      ];

      return await this.getChatResponse(messages, multimodalContext);

    } catch (error) {
      console.error('Eroare răspuns multimodal:', error);
      throw error;
    }
  }

  // Detectare tip input din mesaj
  detectInputType(messageText) {
    if (messageText.includes('🎤 [Voice]')) return 'voice';
    if (messageText.includes('📷 [Photo]')) return 'photo';
    if (messageText.includes('📄 [Document detectat]')) return 'document';
    return 'text';
  }
}

module.exports = new AIService();
