const nodemailer = require('nodemailer');

class VindemIeftinEmailService {
  constructor() {
    // Email transporter setup
    this.transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  /**
   * Send materials list to Vindem-Ieftin.ro
   * Since they don't have public API, we send via email
   */
  async sendMaterialsRequest(projectData, materialsData, userContact) {
    try {
      const emailContent = this.generateEmailContent(projectData, materialsData, userContact);
      
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: 'office@vindem-ieftin.ro', // Vindem-Ieftin email
        cc: userContact.email, // Copy to user
        subject: `🏗️ Cerere Ofertă Materiale - ${projectData.title} - BuildSmart AI`,
        html: emailContent,
        attachments: [
          {
            filename: 'lista_materiale.json',
            content: JSON.stringify(materialsData, null, 2),
          },
        ],
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      console.log('✅ Materials request sent to Vindem-Ieftin:', result.messageId);
      
      return {
        success: true,
        messageId: result.messageId,
        message: 'Cererea a fost trimisă cu succes către Vindem-Ieftin.ro',
      };
      
    } catch (error) {
      console.error('❌ Error sending to Vindem-Ieftin:', error);
      throw error;
    }
  }

  generateEmailContent(projectData, materialsData, userContact) {
    const totalEstimate = materialsData.items.reduce((sum, item) => sum + (item.estimatedPrice || 0), 0);
    
    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .header { background: linear-gradient(135deg, #10B981, #059669); color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; background: #f9f9f9; }
    .section { background: white; padding: 20px; margin: 20px 0; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .section-title { color: #10B981; font-size: 18px; font-weight: bold; margin-bottom: 15px; border-bottom: 2px solid #10B981; padding-bottom: 10px; }
    .info-row { display: flex; padding: 8px 0; border-bottom: 1px solid #eee; }
    .info-label { font-weight: bold; width: 150px; color: #666; }
    .info-value { flex: 1; }
    .materials-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    .materials-table th { background: #10B981; color: white; padding: 12px; text-align: left; }
    .materials-table td { padding: 10px; border-bottom: 1px solid #ddd; }
    .materials-table tr:hover { background: #f5f5f5; }
    .total { background: #10B981; color: white; padding: 15px; text-align: right; font-size: 20px; font-weight: bold; margin-top: 20px; border-radius: 8px; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
    .urgent { background: #FEF3C7; border-left: 4px solid #F59E0B; padding: 15px; margin: 20px 0; }
    .commission-note { background: #DBEAFE; border-left: 4px solid #3B82F6; padding: 15px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🏗️ Cerere Ofertă Materiale Construcții</h1>
    <p style="font-size: 14px; margin-top: 10px;">Generată automat de BuildSmart AI Platform</p>
  </div>

  <div class="content">
    <!-- Project Info -->
    <div class="section">
      <div class="section-title">📋 Informații Proiect</div>
      <div class="info-row">
        <div class="info-label">Nume Proiect:</div>
        <div class="info-value"><strong>${projectData.title}</strong></div>
      </div>
      <div class="info-row">
        <div class="info-label">Tip Construcție:</div>
        <div class="info-value">${projectData.type || 'Casă rezidențială'}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Locație:</div>
        <div class="info-value">${projectData.location?.city || 'N/A'}, ${projectData.location?.county || 'N/A'}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Suprafață:</div>
        <div class="info-value">${projectData.technical?.area || 'N/A'} m²</div>
      </div>
      <div class="info-row">
        <div class="info-label">Buget Estimat:</div>
        <div class="info-value">€${projectData.budget?.max?.toLocaleString() || 'N/A'}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Data Start:</div>
        <div class="info-value">${projectData.startDate || 'În curând'}</div>
      </div>
    </div>

    <!-- Client Contact -->
    <div class="section">
      <div class="section-title">👤 Date Contact Client</div>
      <div class="info-row">
        <div class="info-label">Nume:</div>
        <div class="info-value">${userContact.name}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Email:</div>
        <div class="info-value"><a href="mailto:${userContact.email}">${userContact.email}</a></div>
      </div>
      <div class="info-row">
        <div class="info-label">Telefon:</div>
        <div class="info-value"><a href="tel:${userContact.phone}">${userContact.phone}</a></div>
      </div>
    </div>

    <!-- Materials List -->
    <div class="section">
      <div class="section-title">🏗️ Listă Materiale Necesare</div>
      <p style="color: #666; margin-bottom: 15px;">
        <strong>Total articole:</strong> ${materialsData.items.length} | 
        <strong>Estimare totală:</strong> €${totalEstimate.toLocaleString()}
      </p>
      
      <table class="materials-table">
        <thead>
          <tr>
            <th>Nr.</th>
            <th>Material</th>
            <th>Cantitate</th>
            <th>Unitate</th>
            <th>Specificații</th>
            <th>Estimare Preț</th>
          </tr>
        </thead>
        <tbody>
          ${materialsData.items.map((item, index) => `
            <tr>
              <td>${index + 1}</td>
              <td><strong>${item.name}</strong></td>
              <td>${item.quantity}</td>
              <td>${item.unit}</td>
              <td>${item.specifications || '-'}</td>
              <td>€${(item.estimatedPrice || 0).toLocaleString()}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="total">
        TOTAL ESTIMAT: €${totalEstimate.toLocaleString()}
        <div style="font-size: 14px; font-weight: normal; margin-top: 5px;">
          (prețuri orientative, vă rugăm să ofertați prețurile reale)
        </div>
      </div>
    </div>

    <!-- Commission Note -->
    <div class="commission-note">
      <strong>📊 Model Parteneriat BuildSmart x Vindem-Ieftin:</strong>
      <p style="margin: 10px 0 0 0;">
        Comision platformă: <strong>6% din valoarea comenzii</strong> (va fi facturat separat către BuildSmart).
        Clientul plătește direct către Vindem-Ieftin la prețurile oferite de dumneavoastră.
      </p>
    </div>

    <!-- Urgent Note -->
    <div class="urgent">
      <strong>⚡ Acțiuni Necesare:</strong>
      <ol style="margin: 10px 0 0 0; padding-left: 20px;">
        <li>Verificați lista de materiale atașată (JSON)</li>
        <li>Pregătiți oferta cu prețuri reale și disponibilitate</li>
        <li>Contactați clientul în maxim 48h la datele de contact</li>
        <li>Trimiteți oferta și pe platformă (CC la acest email)</li>
      </ol>
    </div>

    <!-- Additional Notes -->
    ${materialsData.notes ? `
    <div class="section">
      <div class="section-title">📝 Observații Suplimentare</div>
      <p>${materialsData.notes}</p>
    </div>
    ` : ''}
  </div>

  <div class="footer">
    <p>
      <strong>BuildSmart AI Platform</strong><br>
      📧 contact@buildsmart.ro | 📱 +40 XXX XXX XXX<br>
      🌐 <a href="https://buildsmart.ro">www.buildsmart.ro</a>
    </p>
    <p style="margin-top: 15px; color: #999; font-size: 11px;">
      Această cerere a fost generată automat de platforma BuildSmart AI.<br>
      Pentru orice întrebări, contactați echipa noastră de suport.
    </p>
  </div>
</body>
</html>
    `;
  }

  /**
   * Send confirmation email to user
   */
  async sendUserConfirmation(userEmail, projectTitle) {
    try {
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: userEmail,
        subject: `✅ Cererea ta de materiale pentru "${projectTitle}" a fost trimisă`,
        html: `
          <h2>✅ Cerere Trimisă cu Succes!</h2>
          <p>Bună,</p>
          <p>Cererea ta de materiale pentru proiectul <strong>"${projectTitle}"</strong> a fost trimisă către Vindem-Ieftin.ro.</p>
          
          <h3>Ce urmează?</h3>
          <ol>
            <li>Vindem-Ieftin.ro va analiza lista de materiale</li>
            <li>Vei fi contactat în maxim 48h cu o ofertă personalizată</li>
            <li>Vei primi oferta și pe email direct de la ei</li>
          </ol>

          <p><strong>Comision platformă:</strong> 6% din valoarea comenzii (va fi inclus în factura finală)</p>

          <p>Mulțumim că folosești BuildSmart AI!</p>
          
          <hr>
          <p style="font-size: 12px; color: #666;">
            BuildSmart AI Platform | <a href="https://buildsmart.ro">www.buildsmart.ro</a>
          </p>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      console.log('✅ Confirmation sent to user:', userEmail);
      
    } catch (error) {
      console.error('❌ Error sending confirmation:', error);
      // Don't throw - this is non-critical
    }
  }
}

module.exports = new VindemIeftinEmailService();
