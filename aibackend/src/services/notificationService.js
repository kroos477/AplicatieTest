const { Expo } = require('expo-server-sdk');
const nodemailer = require('nodemailer');
const twilio = require('twilio');
const config = require('../config/services.json');

class NotificationService {
    constructor() {
        // Initialize Expo SDK for push notifications
        this.expo = new Expo({ accessToken: config.expo.accessToken });
        
        // Initialize email transport
        this.emailTransport = nodemailer.createTransport(config.email);
        
        // Initialize SMS client
        this.twilioClient = twilio(config.twilio.accountSid, config.twilio.authToken);
        
        // Notification templates
        this.templates = require('../templates/notifications.json');
    }

    async sendProjectUpdate(userId, update) {
        try {
            const notifications = this.generateProjectNotifications(update);
            
            const results = await Promise.all([
                this.sendPushNotification(userId, notifications.push),
                this.sendEmail(userId, notifications.email),
                this.sendSMS(userId, notifications.sms)
            ]);

            return {
                success: true,
                data: {
                    push: results[0],
                    email: results[1],
                    sms: results[2],
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Project Update Notification Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la trimiterea notificărilor'
            };
        }
    }

    async sendPermitStatusUpdate(userId, permitData) {
        try {
            const notifications = this.generatePermitNotifications(permitData);
            
            // Always send push, but email/SMS only for important updates
            const promises = [this.sendPushNotification(userId, notifications.push)];
            
            if (permitData.status === 'approved' || permitData.status === 'rejected') {
                promises.push(
                    this.sendEmail(userId, notifications.email),
                    this.sendSMS(userId, notifications.sms)
                );
            }

            const results = await Promise.all(promises);

            return {
                success: true,
                data: {
                    push: results[0],
                    email: results[1],
                    sms: results[2],
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Permit Status Notification Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la trimiterea notificărilor'
            };
        }
    }

    async sendMaterialDeliveryUpdate(userId, deliveryData) {
        try {
            const notifications = this.generateDeliveryNotifications(deliveryData);
            
            // Send different notifications based on status
            const promises = [this.sendPushNotification(userId, notifications.push)];
            
            if (deliveryData.status === 'out_for_delivery') {
                promises.push(this.sendSMS(userId, notifications.sms));
            }

            if (['delivered', 'failed'].includes(deliveryData.status)) {
                promises.push(
                    this.sendEmail(userId, notifications.email),
                    this.sendSMS(userId, notifications.sms)
                );
            }

            const results = await Promise.all(promises);

            return {
                success: true,
                data: {
                    notifications: results,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Delivery Update Notification Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la trimiterea notificărilor'
            };
        }
    }

    async sendContractorUpdate(userId, contractorData) {
        try {
            const notifications = this.generateContractorNotifications(contractorData);
            
            const results = await Promise.all([
                this.sendPushNotification(userId, notifications.push),
                this.sendEmail(userId, notifications.email)
            ]);

            return {
                success: true,
                data: {
                    push: results[0],
                    email: results[1],
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Contractor Update Notification Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la trimiterea notificărilor'
            };
        }
    }

    async sendUrgentAlert(userId, alertData) {
        try {
            const notifications = this.generateUrgentNotifications(alertData);
            
            // Send to all channels for urgent alerts
            const results = await Promise.all([
                this.sendPushNotification(userId, notifications.push),
                this.sendEmail(userId, notifications.email),
                this.sendSMS(userId, notifications.sms)
            ]);

            return {
                success: true,
                data: {
                    notifications: results,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Urgent Alert Notification Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la trimiterea alertei'
            };
        }
    }

    async sendPushNotification(userId, notification) {
        try {
            // Get user's Expo push tokens
            const pushTokens = await this.getUserPushTokens(userId);
            if (!pushTokens.length) return { success: false, error: 'No push tokens found' };

            // Create messages for each token
            const messages = pushTokens.map(token => ({
                to: token,
                sound: notification.sound || 'default',
                title: notification.title,
                body: notification.body,
                data: notification.data || {},
                priority: notification.priority || 'default',
                badge: notification.badge,
                channelId: notification.channelId
            }));

            // Send notifications in chunks
            const chunks = this.expo.chunkPushNotifications(messages);
            const tickets = [];

            for (const chunk of chunks) {
                try {
                    const ticketChunk = await this.expo.sendPushNotificationsAsync(chunk);
                    tickets.push(...ticketChunk);
                } catch (error) {
                    console.error('Error sending chunk:', error);
                }
            }

            return {
                success: true,
                data: {
                    tickets,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Push Notification Error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async sendEmail(userId, emailData) {
        try {
            // Get user's email
            const userEmail = await this.getUserEmail(userId);
            if (!userEmail) return { success: false, error: 'No email found' };

            const mailOptions = {
                from: config.email.from,
                to: userEmail,
                subject: emailData.subject,
                html: this.renderEmailTemplate(emailData.template, emailData.data)
            };

            const info = await this.emailTransport.sendMail(mailOptions);

            return {
                success: true,
                data: {
                    messageId: info.messageId,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Email Error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async sendSMS(userId, smsData) {
        try {
            // Get user's phone number
            const phoneNumber = await this.getUserPhone(userId);
            if (!phoneNumber) return { success: false, error: 'No phone number found' };

            const message = await this.twilioClient.messages.create({
                body: smsData.text,
                to: phoneNumber,
                from: config.twilio.phoneNumber
            });

            return {
                success: true,
                data: {
                    messageId: message.sid,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('SMS Error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    generateProjectNotifications(update) {
        const template = this.templates.project[update.type];
        if (!template) throw new Error(`Template not found for update type: ${update.type}`);

        return {
            push: {
                title: this.replaceVariables(template.push.title, update),
                body: this.replaceVariables(template.push.body, update),
                data: update,
                sound: 'default',
                priority: update.priority || 'default',
                channelId: 'project-updates'
            },
            email: {
                subject: this.replaceVariables(template.email.subject, update),
                template: template.email.template,
                data: update
            },
            sms: {
                text: this.replaceVariables(template.sms, update)
            }
        };
    }

    generatePermitNotifications(permitData) {
        const template = this.templates.permit[permitData.status];
        if (!template) throw new Error(`Template not found for permit status: ${permitData.status}`);

        return {
            push: {
                title: this.replaceVariables(template.push.title, permitData),
                body: this.replaceVariables(template.push.body, permitData),
                data: permitData,
                sound: permitData.status === 'approved' ? 'success' : 'default',
                priority: permitData.status === 'rejected' ? 'high' : 'default',
                channelId: 'permit-updates'
            },
            email: {
                subject: this.replaceVariables(template.email.subject, permitData),
                template: template.email.template,
                data: permitData
            },
            sms: {
                text: this.replaceVariables(template.sms, permitData)
            }
        };
    }

    generateDeliveryNotifications(deliveryData) {
        const template = this.templates.delivery[deliveryData.status];
        if (!template) throw new Error(`Template not found for delivery status: ${deliveryData.status}`);

        return {
            push: {
                title: this.replaceVariables(template.push.title, deliveryData),
                body: this.replaceVariables(template.push.body, deliveryData),
                data: deliveryData,
                sound: deliveryData.status === 'delivered' ? 'success' : 'default',
                priority: deliveryData.status === 'failed' ? 'high' : 'default',
                channelId: 'delivery-updates'
            },
            email: {
                subject: this.replaceVariables(template.email.subject, deliveryData),
                template: template.email.template,
                data: deliveryData
            },
            sms: {
                text: this.replaceVariables(template.sms, deliveryData)
            }
        };
    }

    generateContractorNotifications(contractorData) {
        const template = this.templates.contractor[contractorData.type];
        if (!template) throw new Error(`Template not found for contractor update type: ${contractorData.type}`);

        return {
            push: {
                title: this.replaceVariables(template.push.title, contractorData),
                body: this.replaceVariables(template.push.body, contractorData),
                data: contractorData,
                sound: 'default',
                channelId: 'contractor-updates'
            },
            email: {
                subject: this.replaceVariables(template.email.subject, contractorData),
                template: template.email.template,
                data: contractorData
            }
        };
    }

    generateUrgentNotifications(alertData) {
        const template = this.templates.urgent[alertData.type];
        if (!template) throw new Error(`Template not found for alert type: ${alertData.type}`);

        return {
            push: {
                title: this.replaceVariables(template.push.title, alertData),
                body: this.replaceVariables(template.push.body, alertData),
                data: alertData,
                sound: 'urgent',
                priority: 'high',
                channelId: 'urgent-alerts'
            },
            email: {
                subject: this.replaceVariables(template.email.subject, alertData),
                template: template.email.template,
                data: alertData
            },
            sms: {
                text: this.replaceVariables(template.sms, alertData)
            }
        };
    }

    replaceVariables(template, data) {
        return template.replace(/\${(\w+)}/g, (match, key) => {
            return data[key] || match;
        });
    }

    renderEmailTemplate(templateName, data) {
        // Implementation depends on your templating engine (e.g., handlebars, ejs)
        // This is a simple example
        const template = this.templates.emailTemplates[templateName];
        return this.replaceVariables(template, data);
    }

    async getUserPushTokens(userId) {
        // Implementation to get user's push tokens from your database
        // This is a placeholder
        return [];
    }

    async getUserEmail(userId) {
        // Implementation to get user's email from your database
        // This is a placeholder
        return null;
    }

    async getUserPhone(userId) {
        // Implementation to get user's phone number from your database
        // This is a placeholder
        return null;
    }
}

module.exports = new NotificationService();
