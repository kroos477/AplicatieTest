const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { OpenAI } = require('openai');
const config = require('../config/services.json');
const { uploadToCloudStorage } = require('../utils/cloudStorage');

class ExecutionMonitoringService {
    constructor() {
        this.openai = new OpenAI({ apiKey: config.openai.apiKey });
    }

    async trackProgress(projectId, updateData) {
        try {
            // 1. Validate and process update data
            const processedUpdate = await this.processProgressUpdate(updateData);
            
            // 2. Calculate progress metrics
            const metrics = await this.calculateProgressMetrics(projectId, processedUpdate);
            
            // 3. Analyze progress against plan
            const analysis = await this.analyzeProgress(projectId, metrics);
            
            // 4. Generate recommendations
            const recommendations = await this.generateProgressRecommendations(analysis);

            // 5. Save update
            await this.saveProgressUpdate(projectId, {
                update: processedUpdate,
                metrics,
                analysis,
                recommendations,
                timestamp: new Date()
            });

            return {
                success: true,
                data: {
                    metrics,
                    analysis,
                    recommendations,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Progress Tracking Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la actualizarea progresului'
            };
        }
    }

    async processImage(projectId, imageData) {
        try {
            // 1. Analyze image content
            const imageAnalysis = await this.analyzeConstructionImage(imageData);
            
            // 2. Extract progress indicators
            const indicators = await this.extractProgressIndicators(imageAnalysis);
            
            // 3. Compare with expected progress
            const comparison = await this.compareWithExpectedProgress(
                projectId,
                indicators
            );
            
            // 4. Generate insights
            const insights = await this.generateImageInsights(comparison);

            // 5. Save image analysis
            await this.saveImageAnalysis(projectId, {
                analysis: imageAnalysis,
                indicators,
                comparison,
                insights,
                timestamp: new Date()
            });

            return {
                success: true,
                data: {
                    indicators,
                    comparison,
                    insights,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Image Analysis Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la analiza imaginii'
            };
        }
    }

    async detectIssues(projectId) {
        try {
            // 1. Get project status data
            const statusData = await this.getProjectStatusData(projectId);
            
            // 2. Analyze for issues
            const issues = await this.analyzeForIssues(statusData);
            
            // 3. Generate solutions
            const solutions = await this.generateIssueSolutions(issues);
            
            // 4. Create action items
            const actionItems = await this.createActionItems(solutions);

            return {
                success: true,
                data: {
                    issues,
                    solutions,
                    actionItems,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Issue Detection Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la detectarea problemelor'
            };
        }
    }

    async uploadDailyPhoto(projectId, photo, metadata) {
        try {
            // 1. Upload photo to cloud storage
            const cloudPath = await uploadToCloudStorage(photo, `projects/${projectId}/photos`);
            
            // 2. Analyze photo with AI
            const analysis = await this.analyzeConstructionPhoto(photo);
            
            // 3. Save to database
            const photoDoc = await mongoose.model('ConstructionPhoto').create({
                projectId,
                photoUrl: cloudPath,
                metadata: {
                    ...metadata,
                    timestamp: new Date(),
                    analysis
                }
            });

            // 4. Update project progress
            await this.updateProjectProgress(projectId);

            return {
                success: true,
                data: {
                    photoId: photoDoc._id,
                    url: cloudPath,
                    analysis
                }
            };
        } catch (error) {
            console.error('Upload Daily Photo Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la upload foto'
            };
        }
    }

    async updateMilestone(projectId, milestoneId, status, evidence) {
        try {
            const project = await mongoose.model('Project').findById(projectId);
            if (!project) throw new Error('Proiect negăsit');

            const milestone = project.milestones.id(milestoneId);
            if (!milestone) throw new Error('Milestone negăsit');

            // Validate milestone completion
            const validationResult = await this.validateMilestoneCompletion(milestone, evidence);
            if (!validationResult.isValid) {
                return {
                    success: false,
                    error: validationResult.reason
                };
            }

            // Update milestone
            milestone.status = status;
            milestone.completedAt = new Date();
            milestone.evidence = evidence;

            // If milestone completed, trigger payment
            if (status === 'completed') {
                await this.triggerMilestonePayment(projectId, milestoneId);
            }

            await project.save();

            return {
                success: true,
                data: {
                    milestone: milestone,
                    nextMilestone: this.getNextMilestone(project),
                    projectProgress: this.calculateProjectProgress(project)
                }
            };
        } catch (error) {
            console.error('Update Milestone Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la actualizare milestone'
            };
        }
    }

    async trackPayments(projectId) {
        try {
            const project = await mongoose.model('Project')
                .findById(projectId)
                .populate('payments');

            const payments = project.payments.map(payment => ({
                milestone: payment.milestone,
                amount: payment.amount,
                status: payment.status,
                scheduledDate: payment.scheduledDate,
                completedDate: payment.completedDate,
                escrowStatus: payment.escrowStatus
            }));

            const totalBudget = project.budget.max;
            const paidAmount = payments
                .filter(p => p.status === 'completed')
                .reduce((sum, p) => sum + p.amount, 0);

            return {
                success: true,
                data: {
                    payments,
                    summary: {
                        totalBudget,
                        paidAmount,
                        remainingAmount: totalBudget - paidAmount,
                        nextPayment: payments.find(p => p.status === 'pending')
                    }
                }
            };
        } catch (error) {
            console.error('Track Payments Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la verificare plăți'
            };
        }
    }

    async processProgressUpdate(updateData) {
        // Validate update data structure
        const requiredFields = ['tasks', 'resources', 'materials', 'notes'];
        for (const field of requiredFields) {
            if (!updateData[field]) {
                throw new Error(`Missing required field: ${field}`);
            }
        }

        // Process tasks
        const processedTasks = await Promise.all(
            updateData.tasks.map(async task => {
                const validation = await this.validateTaskProgress(task);
                if (!validation.isValid) {
                    throw new Error(`Invalid task progress: ${validation.errors.join(', ')}`);
                }
                return {
                    ...task,
                    validation
                };
            })
        );

        // Process resources
        const processedResources = updateData.resources.map(resource => ({
            ...resource,
            utilizationRate: this.calculateResourceUtilization(resource)
        }));

        // Process materials
        const processedMaterials = updateData.materials.map(material => ({
            ...material,
            consumptionRate: this.calculateMaterialConsumption(material)
        }));

        return {
            tasks: processedTasks,
            resources: processedResources,
            materials: processedMaterials,
            notes: updateData.notes,
            processedAt: new Date()
        };
    }

    async validateTaskProgress(task) {
        const prompt = `Validează progresul raportat pentru această sarcină:

Sarcină: ${JSON.stringify(task, null, 2)}

Verifică și returnează un JSON cu:
1. Dacă progresul pare realist
2. Dacă există inconsistențe
3. Potențiale probleme
4. Sugestii de corecție`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în validarea progresului în construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        const validation = JSON.parse(response.choices[0].message.content);
        return {
            isValid: !validation.hasIssues,
            ...validation
        };
    }

    calculateResourceUtilization(resource) {
        const plannedHours = resource.plannedHours || 0;
        const actualHours = resource.actualHours || 0;
        const utilization = (actualHours / plannedHours) * 100;
        
        return {
            rate: Math.min(utilization, 100),
            efficiency: this.calculateEfficiencyScore(resource),
            issues: this.identifyResourceIssues(resource)
        };
    }

    calculateEfficiencyScore(resource) {
        let score = 100;
        
        // Adjust for overtime
        if (resource.actualHours > resource.plannedHours) {
            const overtime = (resource.actualHours - resource.plannedHours) / resource.plannedHours;
            score -= overtime * 20;
        }
        
        // Adjust for idle time
        if (resource.idleTime) {
            score -= (resource.idleTime / resource.actualHours) * 30;
        }
        
        // Adjust for quality issues
        if (resource.qualityIssues) {
            score -= resource.qualityIssues.length * 10;
        }
        
        return Math.max(0, Math.min(100, score));
    }

    identifyResourceIssues(resource) {
        const issues = [];
        
        if (resource.actualHours > resource.plannedHours * 1.2) {
            issues.push('Depășire semnificativă a orelor planificate');
        }
        
        if (resource.idleTime > resource.actualHours * 0.2) {
            issues.push('Timp de inactivitate ridicat');
        }
        
        if (resource.qualityIssues?.length > 2) {
            issues.push('Probleme frecvente de calitate');
        }
        
        return issues;
    }

    calculateMaterialConsumption(material) {
        const plannedQuantity = material.plannedQuantity || 0;
        const actualQuantity = material.actualQuantity || 0;
        const consumption = (actualQuantity / plannedQuantity) * 100;
        
        return {
            rate: consumption,
            efficiency: this.calculateMaterialEfficiency(material),
            waste: this.calculateMaterialWaste(material),
            issues: this.identifyMaterialIssues(material)
        };
    }

    calculateMaterialEfficiency(material) {
        let efficiency = 100;
        
        // Adjust for overconsumption
        if (material.actualQuantity > material.plannedQuantity) {
            const overuse = (material.actualQuantity - material.plannedQuantity) / 
                          material.plannedQuantity;
            efficiency -= overuse * 25;
        }
        
        // Adjust for waste
        if (material.waste) {
            efficiency -= (material.waste / material.actualQuantity) * 30;
        }
        
        // Adjust for quality issues
        if (material.qualityIssues) {
            efficiency -= material.qualityIssues.length * 10;
        }
        
        return Math.max(0, Math.min(100, efficiency));
    }

    calculateMaterialWaste(material) {
        const waste = material.waste || 0;
        const actualQuantity = material.actualQuantity || 0;
        
        return {
            percentage: (waste / actualQuantity) * 100,
            cost: waste * (material.unitPrice || 0),
            causes: material.wasteCauses || [],
            preventableFactor: this.calculatePreventableWaste(material)
        };
    }

    calculatePreventableWaste(material) {
        if (!material.wasteCauses) return 0;
        
        const preventableCauses = [
            'poor_planning',
            'improper_storage',
            'handling_error',
            'excess_mixing'
        ];
        
        const preventableWaste = material.wasteCauses.filter(
            cause => preventableCauses.includes(cause.type)
        );
        
        return (preventableWaste.length / material.wasteCauses.length) * 100;
    }

    identifyMaterialIssues(material) {
        const issues = [];
        
        if (material.actualQuantity > material.plannedQuantity * 1.1) {
            issues.push('Consum excesiv de material');
        }
        
        if (material.waste > material.actualQuantity * 0.15) {
            issues.push('Nivel ridicat de deșeuri');
        }
        
        if (material.qualityIssues?.length > 0) {
            issues.push('Probleme de calitate înregistrate');
        }
        
        return issues;
    }

    async calculateProgressMetrics(projectId, update) {
        // Get project baseline data
        const project = await mongoose.model('Project')
            .findById(projectId)
            .select('timeline budget resources materials')
            .lean();

        // Calculate schedule metrics
        const schedule = this.calculateScheduleMetrics(project, update);
        
        // Calculate cost metrics
        const cost = this.calculateCostMetrics(project, update);
        
        // Calculate quality metrics
        const quality = this.calculateQualityMetrics(update);
        
        // Calculate efficiency metrics
        const efficiency = this.calculateEfficiencyMetrics(project, update);

        return {
            schedule,
            cost,
            quality,
            efficiency,
            timestamp: new Date()
        };
    }

    calculateScheduleMetrics(project, update) {
        // Calculate Schedule Performance Index (SPI)
        const plannedProgress = this.getPlannedProgress(project);
        const actualProgress = this.calculateActualProgress(update);
        const spi = actualProgress / plannedProgress;
        
        // Calculate Schedule Variance (SV)
        const sv = this.calculateScheduleVariance(project, update);
        
        // Estimate completion
        const completion = this.estimateCompletion(project, update);
        
        return {
            spi,
            sv,
            completion,
            status: this.getScheduleStatus(spi, sv)
        };
    }

    calculateCostMetrics(project, update) {
        // Calculate Cost Performance Index (CPI)
        const plannedCost = this.getPlannedCost(project);
        const actualCost = this.calculateActualCost(update);
        const cpi = plannedCost / actualCost;
        
        // Calculate Cost Variance (CV)
        const cv = plannedCost - actualCost;
        
        // Estimate at completion
        const eac = this.estimateCostAtCompletion(project, cpi);
        
        return {
            cpi,
            cv,
            eac,
            status: this.getCostStatus(cpi, cv)
        };
    }

    calculateQualityMetrics(update) {
        // Calculate defect rate
        const defectRate = this.calculateDefectRate(update);
        
        // Calculate rework rate
        const reworkRate = this.calculateReworkRate(update);
        
        // Calculate compliance rate
        const complianceRate = this.calculateComplianceRate(update);
        
        return {
            defectRate,
            reworkRate,
            complianceRate,
            status: this.getQualityStatus(defectRate, reworkRate, complianceRate)
        };
    }

    calculateEfficiencyMetrics(project, update) {
        // Calculate resource efficiency
        const resourceEfficiency = this.calculateResourceEfficiencyRate(update);
        
        // Calculate material efficiency
        const materialEfficiency = this.calculateMaterialEfficiencyRate(update);
        
        // Calculate time efficiency
        const timeEfficiency = this.calculateTimeEfficiencyRate(project, update);
        
        return {
            resourceEfficiency,
            materialEfficiency,
            timeEfficiency,
            status: this.getEfficiencyStatus(
                resourceEfficiency,
                materialEfficiency,
                timeEfficiency
            )
        };
    }

    async analyzeConstructionImage(imageData) {
        // Use OpenAI's GPT-4 Vision API for image analysis
        const response = await this.openai.chat.completions.create({
            model: "gpt-4-vision-preview",
            messages: [
                {
                    role: "system",
                    content: "Ești un expert în analiza imaginilor din construcții."
                },
                {
                    role: "user",
                    content: [
                        { 
                            type: "text", 
                            text: "Analizează această imagine de pe șantier și identifică:" +
                                  "\n1. Stadiul lucrărilor" +
                                  "\n2. Materialele vizibile" +
                                  "\n3. Echipamentele prezente" +
                                  "\n4. Potențiale probleme sau riscuri" +
                                  "\n5. Conformitatea cu normele de siguranță"
                        },
                        {
                            type: "image_url",
                            image_url: {
                                url: imageData.url,
                                detail: "high"
                            }
                        }
                    ]
                }
            ],
            max_tokens: 4096
        });

        return JSON.parse(response.choices[0].message.content);
    }

    async extractProgressIndicators(imageAnalysis) {
        const prompt = `Extrage indicatori de progres din această analiză:

${JSON.stringify(imageAnalysis, null, 2)}

Returnează un JSON cu:
1. Procentaj estimat de finalizare
2. Etape identificate ca finalizate
3. Etape în progres
4. Calitatea execuției observată
5. Conformitatea cu planul`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în evaluarea progresului în construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    async compareWithExpectedProgress(projectId, indicators) {
        // Get project timeline and milestones
        const project = await mongoose.model('Project')
            .findById(projectId)
            .select('timeline milestones specifications')
            .lean();

        // Compare actual vs planned progress
        const comparison = {
            schedule: this.compareSchedule(project, indicators),
            quality: this.compareQuality(project, indicators),
            compliance: this.compareCompliance(project, indicators)
        };

        // Generate deviation alerts
        comparison.alerts = this.generateDeviationAlerts(comparison);

        return comparison;
    }

    compareSchedule(project, indicators) {
        const currentDate = new Date();
        const timeline = project.timeline;
        
        // Calculate planned progress
        const totalDuration = timeline.end - timeline.start;
        const elapsedDuration = currentDate - timeline.start;
        const plannedProgress = (elapsedDuration / totalDuration) * 100;
        
        // Get actual progress from indicators
        const actualProgress = indicators.completionPercentage;
        
        // Calculate variance
        const variance = actualProgress - plannedProgress;
        
        return {
            planned: plannedProgress,
            actual: actualProgress,
            variance,
            status: this.getProgressStatus(variance)
        };
    }

    compareQuality(project, indicators) {
        const specifications = project.specifications;
        const observedQuality = indicators.quality;
        
        // Compare against each specification
        const comparisons = specifications.map(spec => ({
            specification: spec.name,
            expected: spec.requirement,
            observed: observedQuality[spec.name],
            deviation: this.calculateQualityDeviation(
                spec.requirement,
                observedQuality[spec.name]
            ),
            isCompliant: this.checkQualityCompliance(
                spec.requirement,
                observedQuality[spec.name]
            )
        }));
        
        return {
            comparisons,
            overallCompliance: this.calculateOverallQualityCompliance(comparisons)
        };
    }

    compareCompliance(project, indicators) {
        const requirements = project.specifications.filter(
            spec => spec.type === 'regulatory'
        );
        
        // Compare against each requirement
        const comparisons = requirements.map(req => ({
            requirement: req.name,
            expected: req.criteria,
            observed: indicators.compliance[req.name],
            isCompliant: this.checkRequirementCompliance(
                req.criteria,
                indicators.compliance[req.name]
            ),
            risk: this.assessComplianceRisk(
                req.importance,
                indicators.compliance[req.name]
            )
        }));
        
        return {
            comparisons,
            overallCompliance: this.calculateOverallCompliance(comparisons),
            risks: this.identifyComplianceRisks(comparisons)
        };
    }

    generateDeviationAlerts(comparison) {
        const alerts = [];
        
        // Schedule alerts
        if (Math.abs(comparison.schedule.variance) > 10) {
            alerts.push({
                type: 'schedule',
                severity: comparison.schedule.variance < 0 ? 'high' : 'medium',
                message: `Deviație de ${Math.abs(comparison.schedule.variance)}% față de planificare`
            });
        }
        
        // Quality alerts
        const qualityIssues = comparison.quality.comparisons.filter(
            c => !c.isCompliant
        );
        if (qualityIssues.length > 0) {
            alerts.push({
                type: 'quality',
                severity: 'high',
                message: `${qualityIssues.length} probleme de calitate identificate`,
                issues: qualityIssues
            });
        }
        
        // Compliance alerts
        const complianceIssues = comparison.compliance.comparisons.filter(
            c => !c.isCompliant
        );
        if (complianceIssues.length > 0) {
            alerts.push({
                type: 'compliance',
                severity: 'critical',
                message: `${complianceIssues.length} neconformități identificate`,
                issues: complianceIssues
            });
        }
        
        return alerts;
    }

    async generateImageInsights(comparison) {
        const prompt = `Generează insights bazate pe această comparație:

${JSON.stringify(comparison, null, 2)}

Returnează un JSON cu:
1. Observații cheie
2. Recomandări de acțiune
3. Riscuri identificate
4. Oportunități de optimizare`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în analiza progresului în construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    async analyzeForIssues(statusData) {
        // Define issue categories
        const categories = [
            'schedule',
            'quality',
            'safety',
            'resources',
            'materials',
            'compliance'
        ];

        // Analyze each category
        const issues = await Promise.all(
            categories.map(category =>
                this.analyzeIssueCategory(category, statusData)
            )
        );

        // Consolidate and prioritize issues
        return this.consolidateIssues(issues);
    }

    async analyzeIssueCategory(category, statusData) {
        const prompt = `Analizează această categorie de probleme:

Categorie: ${category}
Date status: ${JSON.stringify(statusData, null, 2)}

Returnează un JSON cu:
1. Probleme identificate
2. Severitate pentru fiecare
3. Impact potențial
4. Urgența rezolvării`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în identificarea problemelor în construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return {
            category,
            analysis: JSON.parse(response.choices[0].message.content)
        };
    }

    consolidateIssues(categoryIssues) {
        // Flatten all issues
        const allIssues = categoryIssues.flatMap(category =>
            category.analysis.issues.map(issue => ({
                ...issue,
                category: category.category
            }))
        );

        // Calculate priority scores
        const scoredIssues = allIssues.map(issue => ({
            ...issue,
            priorityScore: this.calculateIssuePriority(issue)
        }));

        // Sort by priority
        return scoredIssues.sort((a, b) => b.priorityScore - a.priorityScore);
    }

    calculateIssuePriority(issue) {
        // Base weights
        const weights = {
            severity: 0.4,
            urgency: 0.3,
            impact: 0.3
        };

        // Category multipliers
        const categoryMultipliers = {
            safety: 2.0,
            compliance: 1.5,
            quality: 1.2,
            schedule: 1.0,
            resources: 0.8,
            materials: 0.8
        };

        // Calculate base score
        const baseScore = (
            (issue.severity * weights.severity) +
            (issue.urgency * weights.urgency) +
            (issue.impact * weights.impact)
        );

        // Apply category multiplier
        return baseScore * (categoryMultipliers[issue.category] || 1.0);
    }

    async generateIssueSolutions(issues) {
        return Promise.all(
            issues.map(issue => this.generateSolution(issue))
        );
    }

    async generateSolution(issue) {
        const prompt = `Generează soluții pentru această problemă:

${JSON.stringify(issue, null, 2)}

Returnează un JSON cu:
1. Soluții posibile
2. Resurse necesare
3. Timeline estimat
4. Riscuri asociate
5. Costuri estimate`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în rezolvarea problemelor în construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return {
            issue,
            solutions: JSON.parse(response.choices[0].message.content)
        };
    }

    async createActionItems(solutions) {
        return solutions.map(solution => ({
            issue: solution.issue,
            actions: this.generateActionSteps(solution),
            assignments: this.assignResponsibilities(solution),
            timeline: this.createActionTimeline(solution),
            monitoring: this.createMonitoringPlan(solution)
        }));
    }

    generateActionSteps(solution) {
        const steps = [];
        
        // Add immediate actions
        solution.solutions.immediate?.forEach(action => {
            steps.push({
                type: 'immediate',
                description: action.description,
                duration: action.estimatedDuration,
                resources: action.requiredResources
            });
        });
        
        // Add preventive actions
        solution.solutions.preventive?.forEach(action => {
            steps.push({
                type: 'preventive',
                description: action.description,
                duration: action.estimatedDuration,
                resources: action.requiredResources
            });
        });
        
        return steps;
    }

    assignResponsibilities(solution) {
        const assignments = [];
        
        solution.solutions.actions?.forEach(action => {
            // Determine required roles
            const roles = this.determineRequiredRoles(action);
            
            // Create assignment for each role
            roles.forEach(role => {
                assignments.push({
                    role,
                    tasks: action.tasks,
                    responsibilities: action.responsibilities,
                    authority: this.determineAuthority(role, action)
                });
            });
        });
        
        return assignments;
    }

    determineRequiredRoles(action) {
        const roles = new Set();
        
        // Add roles based on task type
        if (action.type === 'technical') {
            roles.add('engineer');
            roles.add('foreman');
        }
        if (action.type === 'safety') {
            roles.add('safety_officer');
        }
        if (action.type === 'quality') {
            roles.add('quality_inspector');
        }
        
        // Add roles based on resources
        action.requiredResources?.forEach(resource => {
            if (resource.type === 'equipment') {
                roles.add('equipment_operator');
            }
            if (resource.type === 'material') {
                roles.add('material_handler');
            }
        });
        
        return Array.from(roles);
    }

    determineAuthority(role, action) {
        const authorities = {
            engineer: ['approve_changes', 'stop_work', 'modify_specs'],
            foreman: ['assign_tasks', 'request_resources', 'report_issues'],
            safety_officer: ['stop_work', 'require_ppe', 'issue_warnings'],
            quality_inspector: ['reject_work', 'require_rework', 'approve_quality']
        };
        
        return authorities[role] || ['report_issues'];
    }

    createActionTimeline(solution) {
        const timeline = {
            phases: [],
            milestones: [],
            dependencies: []
        };
        
        // Create phases
        solution.solutions.actions?.forEach(action => {
            const phase = {
                name: action.description,
                duration: action.estimatedDuration,
                start: null, // Will be set during scheduling
                end: null,
                resources: action.requiredResources,
                predecessors: action.dependencies || []
            };
            
            timeline.phases.push(phase);
        });
        
        // Add milestones
        solution.solutions.milestones?.forEach(milestone => {
            timeline.milestones.push({
                name: milestone.name,
                criteria: milestone.criteria,
                target: milestone.targetDate
            });
        });
        
        // Identify dependencies
        timeline.phases.forEach(phase => {
            phase.predecessors.forEach(pred => {
                timeline.dependencies.push({
                    from: pred,
                    to: phase.name,
                    type: 'finish-to-start'
                });
            });
        });
        
        return timeline;
    }

    createMonitoringPlan(solution) {
        const plan = {
            metrics: [],
            checkpoints: [],
            reports: []
        };
        
        // Define metrics to track
        solution.solutions.monitoring?.metrics?.forEach(metric => {
            plan.metrics.push({
                name: metric.name,
                frequency: metric.frequency,
                threshold: metric.threshold,
                responsibility: metric.measuredBy
            });
        });
        
        // Define checkpoints
        solution.solutions.monitoring?.checkpoints?.forEach(checkpoint => {
            plan.checkpoints.push({
                name: checkpoint.name,
                timing: checkpoint.timing,
                criteria: checkpoint.criteria,
                reviewer: checkpoint.reviewer
            });
        });
        
        // Define reporting requirements
        solution.solutions.monitoring?.reporting?.forEach(report => {
            plan.reports.push({
                type: report.type,
                frequency: report.frequency,
                content: report.requiredContent,
                audience: report.audience
            });
        });
        
        return plan;
    }

    async analyzeConstructionPhoto(photo) {
        try {
            const response = await this.openai.chat.completions.create({
                model: "gpt-4-vision-preview",
                messages: [
                    {
                        role: "system",
                        content: "Ești un expert în construcții care analizează fotografii din șantier."
                    },
                    {
                        role: "user",
                        content: [
                            { type: "text", text: "Analizează această imagine din șantier și oferă: 1) Etapa de construcție, 2) Progresul estimat (%), 3) Probleme vizibile, 4) Recomandări" },
                            { type: "image", image_url: photo }
                        ]
                    }
                ],
                response_format: { type: "json_object" }
            });

            return JSON.parse(response.choices[0].message.content);
        } catch (error) {
            console.error('Photo Analysis Error:', error);
            return null;
        }
    }

    async updateProjectProgress(projectId) {
        const project = await mongoose.model('Project').findById(projectId);
        if (!project) return;

        // Get last 7 days of photos
        const recentPhotos = await mongoose.model('ConstructionPhoto')
            .find({
                projectId,
                'metadata.timestamp': { 
                    $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                }
            })
            .sort('-metadata.timestamp');

        // Calculate average progress from photo analyses
        const progressPoints = recentPhotos
            .map(photo => photo.metadata.analysis?.progress || 0);
        
        const averageProgress = progressPoints.length > 0
            ? Math.round(progressPoints.reduce((a, b) => a + b) / progressPoints.length)
            : project.progress;

        // Update project progress
        project.progress = averageProgress;
        await project.save();
    }

    async validateMilestoneCompletion(milestone, evidence) {
        // Basic validation
        if (!evidence || !evidence.photos || evidence.photos.length === 0) {
            return {
                isValid: false,
                reason: 'Trebuie să includeți poze pentru validare'
            };
        }

        // Analyze all evidence photos
        const photoAnalyses = await Promise.all(
            evidence.photos.map(photo => this.analyzeConstructionPhoto(photo))
        );

        // Check if photos show completed work
        const validationIssues = photoAnalyses
            .filter(analysis => analysis?.issues?.length > 0)
            .map(analysis => analysis.issues)
            .flat();

        if (validationIssues.length > 0) {
            return {
                isValid: false,
                reason: 'Probleme identificate: ' + validationIssues.join(', ')
            };
        }

        return { isValid: true };
    }

    async triggerMilestonePayment(projectId, milestoneId) {
        const project = await mongoose.model('Project').findById(projectId);
        const milestone = project.milestones.id(milestoneId);

        // Create payment record
        await mongoose.model('Payment').create({
            projectId,
            milestoneId,
            amount: milestone.payment.amount,
            scheduledDate: new Date(),
            status: 'pending',
            escrowStatus: 'holding'
        });

        // Notify relevant parties
        // TODO: Implement notifications
    }

    getNextMilestone(project) {
        return project.milestones.find(m => m.status === 'pending');
    }

    calculateProjectProgress(project) {
        const completedMilestones = project.milestones
            .filter(m => m.status === 'completed').length;
        
        return Math.round((completedMilestones / project.milestones.length) * 100);
    }
}

module.exports = new ExecutionMonitoringService();
