const axios = require('axios');
const config = require('../config/services.json');
const { OpenAI } = require('openai');
const mongoose = require('mongoose');
const { calculateReputationScore } = require('../utils/reputationUtils');

class ContractorMarketplaceService {
    constructor() {
        this.openai = new OpenAI({ apiKey: config.openai.apiKey });
    }

    async matchContractors(projectData) {
        try {
            // 1. Extract project requirements
            const requirements = await this.extractRequirements(projectData);
            
            // 2. Search for matching contractors
            const contractors = await this.findMatchingContractors(requirements);
            
            // 3. Score and rank contractors
            const rankedContractors = await this.rankContractors(contractors, requirements);
            
            // 4. Generate recommendation report
            const report = await this.generateRecommendationReport(rankedContractors, requirements);

            return {
                success: true,
                data: {
                    matches: rankedContractors,
                    report,
                    requirements,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Contractor Matching Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la găsirea contractorilor'
            };
        }
    }

    async processBid(bidData) {
        try {
            // 1. Validate bid
            const validation = this.validateBid(bidData);
            if (!validation.isValid) {
                throw new Error(`Invalid bid: ${validation.errors.join(', ')}`);
            }

            // 2. Check contractor eligibility
            const eligibility = await this.checkContractorEligibility(bidData.contractorId);
            if (!eligibility.isEligible) {
                throw new Error(`Contractor not eligible: ${eligibility.reason}`);
            }

            // 3. Process bid
            const processedBid = await this.createBid(bidData);

            // 4. Generate comparison report
            const comparisonReport = await this.generateBidComparisonReport(
                processedBid,
                bidData.projectId
            );

            return {
                success: true,
                data: {
                    bid: processedBid,
                    comparison: comparisonReport,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Bid Processing Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la procesarea ofertei'
            };
        }
    }

    async verifyContractor(contractorData) {
        try {
            // 1. Verify company registration
            const registration = await this.verifyCompanyRegistration(contractorData);
            
            // 2. Check licenses and certifications
            const licenses = await this.verifyLicenses(contractorData.licenses);
            
            // 3. Verify insurance
            const insurance = await this.verifyInsurance(contractorData.insurance);
            
            // 4. Check financial health
            const financial = await this.checkFinancialHealth(contractorData);
            
            // 5. Verify work history
            const workHistory = await this.verifyWorkHistory(contractorData.projects);

            return {
                success: true,
                data: {
                    isVerified: registration.isValid && licenses.isValid && 
                              insurance.isValid && financial.isHealthy,
                    verificationDetails: {
                        registration,
                        licenses,
                        insurance,
                        financial,
                        workHistory
                    },
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Contractor Verification Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la verificarea contractorului'
            };
        }
    }

    async listContractors(filters) {
        try {
            // 1. Apply filters and get contractors
            const query = this.buildContractorQuery(filters);
            const contractors = await mongoose.model('Company')
                .find(query)
                .select('-internal -financials')
                .sort('-reputationScore');

            // 2. Calculate market metrics
            const metrics = await this.calculateMarketMetrics(contractors);

            // 3. Get recommendations based on market data
            const recommendations = await this.generateMarketRecommendations(metrics);

            return {
                success: true,
                data: {
                    contractors,
                    metrics,
                    recommendations,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('List Contractors Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la listarea firmelor'
            };
        }
    }

    async submitBid(projectId, contractorId, bidData) {
        try {
            // 1. Validate bid data
            const validation = await this.validateBid(bidData);
            if (!validation.isValid) {
                return {
                    success: false,
                    error: validation.errors.join(', ')
                };
            }

            // 2. Check contractor eligibility
            const eligibility = await this.checkContractorEligibility(contractorId, projectId);
            if (!eligibility.isEligible) {
                return {
                    success: false,
                    error: eligibility.reason
                };
            }

            // 3. Create bid
            const bid = await mongoose.model('Bid').create({
                projectId,
                contractorId,
                amount: bidData.amount,
                timeline: bidData.timeline,
                materials: bidData.materials,
                team: bidData.team,
                methodology: bidData.methodology,
                status: 'pending',
                submittedAt: new Date()
            });

            // 4. Analyze bid competitiveness
            const analysis = await this.analyzeBidCompetitiveness(bid, projectId);

            return {
                success: true,
                data: {
                    bid,
                    analysis,
                    recommendations: analysis.recommendations
                }
            };
        } catch (error) {
            console.error('Submit Bid Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la trimiterea ofertei'
            };
        }
    }

    async evaluateContractor(contractorId, evaluationData) {
        try {
            // 1. Validate evaluation data
            const validation = await this.validateEvaluation(evaluationData);
            if (!validation.isValid) {
                return {
                    success: false,
                    error: validation.errors.join(', ')
                };
            }

            // 2. Process evaluation
            const evaluation = await mongoose.model('Evaluation').create({
                contractorId,
                projectId: evaluationData.projectId,
                ratings: evaluationData.ratings,
                comments: evaluationData.comments,
                evidence: evaluationData.evidence,
                submittedAt: new Date()
            });

            // 3. Update contractor reputation
            await this.updateContractorReputation(contractorId);

            // 4. Generate insights
            const insights = await this.generateEvaluationInsights(evaluation);

            return {
                success: true,
                data: {
                    evaluation,
                    insights,
                    newReputationScore: await this.getContractorReputation(contractorId)
                }
            };
        } catch (error) {
            console.error('Evaluate Contractor Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la evaluarea firmei'
            };
        }
    }

    async extractRequirements(projectData) {
        const prompt = `Analizează datele proiectului și extrage cerințele cheie pentru contractori:

Proiect:
${JSON.stringify(projectData, null, 2)}

Returnează un JSON cu:
1. Specializări necesare
2. Experiență minimă necesară
3. Capacitate de lucru necesară
4. Certificări necesare
5. Echipamente necesare`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în analiza proiectelor de construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    async findMatchingContractors(requirements) {
        // Build search query
        const query = {
            'specialties': { $in: requirements.specialties },
            'experience': { $gte: requirements.minExperience },
            'capacity.workers': { $gte: requirements.minWorkers },
            'certifications': { $all: requirements.requiredCertifications },
            'status': 'active',
            'availability': true
        };

        // Add equipment requirements if any
        if (requirements.equipment?.length > 0) {
            query['equipment'] = { 
                $all: requirements.equipment.map(eq => ({
                    $elemMatch: { type: eq }
                }))
            };
        }

        try {
            const contractors = await mongoose.model('Company').find(query)
                .select('-__v -internal')
                .populate('reviews')
                .lean();

            return contractors;
        } catch (error) {
            console.error('Error finding contractors:', error);
            throw error;
        }
    }

    async rankContractors(contractors, requirements) {
        // Calculate scores for each contractor
        const scoredContractors = contractors.map(contractor => {
            const scores = {
                experience: this.calculateExperienceScore(contractor, requirements),
                expertise: this.calculateExpertiseScore(contractor, requirements),
                reputation: this.calculateReputationScore(contractor),
                capacity: this.calculateCapacityScore(contractor, requirements),
                reliability: this.calculateReliabilityScore(contractor)
            };

            const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);

            return {
                contractor,
                scores,
                totalScore,
                ranking: null // Will be set after sorting
            };
        });

        // Sort by total score and assign rankings
        return scoredContractors
            .sort((a, b) => b.totalScore - a.totalScore)
            .map((item, index) => ({
                ...item,
                ranking: index + 1
            }));
    }

    calculateExperienceScore(contractor, requirements) {
        const score = (contractor.experience / requirements.minExperience) * 30;
        return Math.min(score, 30); // Cap at 30 points
    }

    calculateExpertiseScore(contractor, requirements) {
        const requiredSpecialties = new Set(requirements.specialties);
        const contractorSpecialties = new Set(contractor.specialties);
        
        const matchingSpecialties = [...requiredSpecialties].filter(x => 
            contractorSpecialties.has(x)
        );

        return (matchingSpecialties.length / requiredSpecialties.size) * 25;
    }

    calculateReputationScore(contractor) {
        if (!contractor.reviews?.length) return 10; // Base score for new contractors

        const averageRating = contractor.reviews.reduce((sum, review) => 
            sum + review.rating, 0) / contractor.reviews.length;

        return Math.min(averageRating * 5, 20); // Max 20 points
    }

    calculateCapacityScore(contractor, requirements) {
        const workerScore = Math.min(
            (contractor.capacity.workers / requirements.minWorkers) * 10,
            10
        );

        const equipmentScore = requirements.equipment.reduce((score, eq) => {
            const hasEquipment = contractor.equipment.some(e => e.type === eq);
            return score + (hasEquipment ? 5 : 0);
        }, 0);

        return Math.min(workerScore + equipmentScore, 15);
    }

    calculateReliabilityScore(contractor) {
        let score = 10; // Base score

        // Add points for certifications
        score += Math.min(contractor.certifications.length * 2, 4);

        // Add points for insurance coverage
        if (contractor.insurance?.liability) score += 2;
        if (contractor.insurance?.workers) score += 2;
        if (contractor.insurance?.equipment) score += 2;

        return score;
    }

    async generateRecommendationReport(rankedContractors, requirements) {
        const report = {
            summary: {
                totalMatches: rankedContractors.length,
                highlyRecommended: rankedContractors.filter(c => c.totalScore >= 80).length,
                averageScore: rankedContractors.reduce((sum, c) => sum + c.totalScore, 0) / 
                             rankedContractors.length
            },
            topContractors: rankedContractors.slice(0, 5).map(c => ({
                name: c.contractor.name,
                score: c.totalScore,
                ranking: c.ranking,
                strengths: this.identifyStrengths(c),
                considerations: this.identifyConsiderations(c, requirements)
            })),
            requirementsSummary: {
                met: this.summarizeRequirementsCoverage(rankedContractors, requirements),
                recommendations: this.generateRequirementsRecommendations(
                    rankedContractors,
                    requirements
                )
            }
        };

        return report;
    }

    identifyStrengths(scoredContractor) {
        const strengths = [];
        const scores = scoredContractor.scores;

        if (scores.experience >= 25) {
            strengths.push('Experiență vastă în domeniu');
        }
        if (scores.expertise >= 20) {
            strengths.push('Expertiză relevantă pentru proiect');
        }
        if (scores.reputation >= 15) {
            strengths.push('Reputație excelentă');
        }
        if (scores.capacity >= 12) {
            strengths.push('Capacitate mare de execuție');
        }
        if (scores.reliability >= 8) {
            strengths.push('Nivel ridicat de încredere');
        }

        return strengths;
    }

    identifyConsiderations(scoredContractor, requirements) {
        const considerations = [];
        const scores = scoredContractor.scores;

        if (scores.experience < 15) {
            considerations.push('Experiență sub media recomandată');
        }
        if (scores.expertise < 15) {
            considerations.push('Ar putea necesita subcontractori pentru unele specializări');
        }
        if (scores.capacity < 8) {
            considerations.push('Capacitate limitată - verificați disponibilitatea');
        }
        if (scores.reliability < 6) {
            considerations.push('Recomandată verificare suplimentară a credențialelor');
        }

        return considerations;
    }

    summarizeRequirementsCoverage(contractors, requirements) {
        const coverage = {
            specialties: new Set(),
            certifications: new Set(),
            equipment: new Set()
        };

        contractors.forEach(c => {
            c.contractor.specialties.forEach(s => coverage.specialties.add(s));
            c.contractor.certifications.forEach(cert => coverage.certifications.add(cert));
            c.contractor.equipment.forEach(eq => coverage.equipment.add(eq.type));
        });

        return {
            specialties: {
                required: requirements.specialties,
                available: Array.from(coverage.specialties),
                coverage: this.calculateCoveragePercentage(
                    requirements.specialties,
                    coverage.specialties
                )
            },
            certifications: {
                required: requirements.requiredCertifications,
                available: Array.from(coverage.certifications),
                coverage: this.calculateCoveragePercentage(
                    requirements.requiredCertifications,
                    coverage.certifications
                )
            },
            equipment: {
                required: requirements.equipment,
                available: Array.from(coverage.equipment),
                coverage: this.calculateCoveragePercentage(
                    requirements.equipment,
                    coverage.equipment
                )
            }
        };
    }

    calculateCoveragePercentage(required, available) {
        const requiredSet = new Set(required);
        const availableSet = new Set(available);
        
        let covered = 0;
        requiredSet.forEach(item => {
            if (availableSet.has(item)) covered++;
        });

        return (covered / requiredSet.size) * 100;
    }

    async generateRequirementsRecommendations(contractors, requirements) {
        const prompt = `Analizează acoperirea cerințelor și generează recomandări:

Cerințe: ${JSON.stringify(requirements)}
Contractori disponibili: ${contractors.length}
Acoperire specialități: ${this.summarizeRequirementsCoverage(contractors, requirements)}

Returnează un JSON cu:
1. Recomandări pentru lipsuri identificate
2. Sugestii de ajustare cerințe
3. Strategie de contractare recomandată`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în managementul contractorilor în construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    validateBid(bidData) {
        const requiredFields = [
            'contractorId',
            'projectId',
            'amount',
            'timeline',
            'resources',
            'methodology'
        ];

        const errors = [];

        // Check required fields
        requiredFields.forEach(field => {
            if (!bidData[field]) {
                errors.push(`Missing required field: ${field}`);
            }
        });

        // Validate amount
        if (bidData.amount && bidData.amount <= 0) {
            errors.push('Bid amount must be greater than 0');
        }

        // Validate timeline
        if (bidData.timeline) {
            if (!bidData.timeline.start || !bidData.timeline.end) {
                errors.push('Timeline must include start and end dates');
            }
            if (new Date(bidData.timeline.start) >= new Date(bidData.timeline.end)) {
                errors.push('Timeline end date must be after start date');
            }
        }

        // Validate resources
        if (bidData.resources) {
            if (!Array.isArray(bidData.resources.team) || bidData.resources.team.length === 0) {
                errors.push('Resources must include at least one team member');
            }
            if (!Array.isArray(bidData.resources.equipment) || bidData.resources.equipment.length === 0) {
                errors.push('Resources must include at least one equipment item');
            }
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    async checkContractorEligibility(contractorId) {
        try {
            const contractor = await mongoose.model('Company').findById(contractorId)
                .select('status verificationStatus insurance licenses activeProjects blacklistStatus')
                .lean();

            if (!contractor) {
                return { isEligible: false, reason: 'Contractor not found' };
            }

            const checks = [
                {
                    condition: contractor.status === 'active',
                    reason: 'Contractor account is not active'
                },
                {
                    condition: contractor.verificationStatus === 'verified',
                    reason: 'Contractor is not verified'
                },
                {
                    condition: this.isInsuranceValid(contractor.insurance),
                    reason: 'Invalid or expired insurance'
                },
                {
                    condition: this.areLicensesValid(contractor.licenses),
                    reason: 'Invalid or expired licenses'
                },
                {
                    condition: contractor.activeProjects.length < 5,
                    reason: 'Too many active projects'
                },
                {
                    condition: !contractor.blacklistStatus?.isBlacklisted,
                    reason: 'Contractor is blacklisted'
                }
            ];

            const failedCheck = checks.find(check => !check.condition);

            return failedCheck
                ? { isEligible: false, reason: failedCheck.reason }
                : { isEligible: true };

        } catch (error) {
            console.error('Error checking contractor eligibility:', error);
            throw error;
        }
    }

    isInsuranceValid(insurance) {
        if (!insurance) return false;
        return new Date(insurance.expiryDate) > new Date();
    }

    areLicensesValid(licenses) {
        if (!licenses || licenses.length === 0) return false;
        const now = new Date();
        return licenses.every(license => 
            new Date(license.expiryDate) > now && license.status === 'active'
        );
    }

    async createBid(bidData) {
        try {
            const bid = new mongoose.model('Bid')({
                ...bidData,
                status: 'pending',
                submittedAt: new Date()
            });

            await bid.save();
            return bid;
        } catch (error) {
            console.error('Error creating bid:', error);
            throw error;
        }
    }

    async generateBidComparisonReport(newBid, projectId) {
        try {
            // Get all bids for the project
            const bids = await mongoose.model('Bid')
                .find({ projectId })
                .populate('contractorId', 'name experience rating')
                .lean();

            // Calculate statistics
            const stats = this.calculateBidStatistics(bids);

            // Generate comparison insights
            const insights = await this.generateBidInsights(newBid, bids, stats);

            return {
                statistics: stats,
                insights,
                recommendation: this.generateBidRecommendation(newBid, stats, insights)
            };
        } catch (error) {
            console.error('Error generating bid comparison:', error);
            throw error;
        }
    }

    calculateBidStatistics(bids) {
        const amounts = bids.map(b => b.amount);
        return {
            count: bids.length,
            average: amounts.reduce((a, b) => a + b, 0) / bids.length,
            median: this.calculateMedian(amounts),
            min: Math.min(...amounts),
            max: Math.max(...amounts),
            standardDeviation: this.calculateStandardDeviation(amounts)
        };
    }

    calculateMedian(numbers) {
        const sorted = numbers.slice().sort((a, b) => a - b);
        const middle = Math.floor(sorted.length / 2);
        
        if (sorted.length % 2 === 0) {
            return (sorted[middle - 1] + sorted[middle]) / 2;
        }
        
        return sorted[middle];
    }

    calculateStandardDeviation(numbers) {
        const avg = numbers.reduce((a, b) => a + b, 0) / numbers.length;
        const squareDiffs = numbers.map(n => Math.pow(n - avg, 2));
        const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / squareDiffs.length;
        return Math.sqrt(avgSquareDiff);
    }

    async generateBidInsights(newBid, allBids, stats) {
        const prompt = `Analizează această ofertă în contextul celorlalte oferte:

Ofertă nouă: ${JSON.stringify(newBid)}
Statistici oferte: ${JSON.stringify(stats)}
Număr total oferte: ${allBids.length}

Returnează un JSON cu:
1. Analiza prețului (competitivitate, justificare)
2. Analiza timeline-ului
3. Analiza resurselor propuse
4. Riscuri potențiale
5. Oportunități`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în analiza ofertelor în construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    generateBidRecommendation(bid, stats, insights) {
        // Price analysis
        const priceScore = this.analyzeBidPrice(bid.amount, stats);
        
        // Timeline analysis
        const timelineScore = this.analyzeBidTimeline(bid.timeline);
        
        // Resources analysis
        const resourcesScore = this.analyzeBidResources(bid.resources);
        
        // Calculate total score
        const totalScore = (priceScore * 0.4) + (timelineScore * 0.3) + (resourcesScore * 0.3);
        
        // Generate recommendation
        return {
            score: totalScore,
            recommendation: totalScore >= 80 ? 'accept' :
                          totalScore >= 60 ? 'negotiate' : 'reject',
            scores: {
                price: priceScore,
                timeline: timelineScore,
                resources: resourcesScore
            },
            rationale: this.generateRecommendationRationale(
                totalScore,
                { price: priceScore, timeline: timelineScore, resources: resourcesScore },
                insights
            )
        };
    }

    analyzeBidPrice(amount, stats) {
        // Base score of 70
        let score = 70;
        
        // Adjust based on deviation from median
        const percentageFromMedian = ((amount - stats.median) / stats.median) * 100;
        
        if (Math.abs(percentageFromMedian) <= 5) {
            score += 20; // Very competitive
        } else if (Math.abs(percentageFromMedian) <= 10) {
            score += 10; // Competitive
        } else if (Math.abs(percentageFromMedian) <= 15) {
            // No adjustment
        } else if (Math.abs(percentageFromMedian) <= 25) {
            score -= 10; // Less competitive
        } else {
            score -= 20; // Not competitive
        }
        
        // Adjust if price is too low (potential risk)
        if (amount < stats.min * 1.1) {
            score -= 15;
        }
        
        return Math.max(0, Math.min(100, score));
    }

    analyzeBidTimeline(timeline) {
        let score = 70;
        
        // Check if timeline is realistic
        const duration = (new Date(timeline.end) - new Date(timeline.start)) / (1000 * 60 * 60 * 24);
        
        if (duration < 30) {
            score -= 20; // Too short
        } else if (duration > 365) {
            score -= 10; // Too long
        }
        
        // Check milestones
        if (timeline.milestones?.length >= 5) {
            score += 15;
        } else if (timeline.milestones?.length >= 3) {
            score += 10;
        }
        
        // Check if includes buffer time
        if (timeline.bufferDays && timeline.bufferDays >= duration * 0.1) {
            score += 15;
        }
        
        return Math.max(0, Math.min(100, score));
    }

    analyzeBidResources(resources) {
        let score = 70;
        
        // Check team composition
        if (resources.team?.length >= 5) {
            score += 10;
        }
        
        // Check key roles
        const keyRoles = ['project_manager', 'site_manager', 'engineer'];
        const hasKeyRoles = keyRoles.every(role => 
            resources.team?.some(member => member.role === role)
        );
        if (hasKeyRoles) {
            score += 10;
        }
        
        // Check equipment
        if (resources.equipment?.length >= 3) {
            score += 10;
        }
        
        // Check backup resources
        if (resources.backup) {
            score += 10;
        }
        
        return Math.max(0, Math.min(100, score));
    }

    generateRecommendationRationale(totalScore, scores, insights) {
        const rationale = {
            summary: totalScore >= 80 ? 'Ofertă foarte competitivă' :
                    totalScore >= 60 ? 'Ofertă acceptabilă cu puncte de negociere' :
                    'Ofertă sub așteptări',
            strengths: [],
            weaknesses: [],
            negotiationPoints: []
        };

        // Add price-related points
        if (scores.price >= 80) {
            rationale.strengths.push('Preț foarte competitiv');
        } else if (scores.price <= 60) {
            rationale.weaknesses.push('Preț necompetitiv');
            rationale.negotiationPoints.push('Discutare structură preț și potențiale optimizări');
        }

        // Add timeline-related points
        if (scores.timeline >= 80) {
            rationale.strengths.push('Timeline bine structurat și realist');
        } else if (scores.timeline <= 60) {
            rationale.weaknesses.push('Timeline problematic');
            rationale.negotiationPoints.push('Clarificări timeline și milestone-uri');
        }

        // Add resources-related points
        if (scores.resources >= 80) {
            rationale.strengths.push('Resurse adecvate și bine planificate');
        } else if (scores.resources <= 60) {
            rationale.weaknesses.push('Resurse insuficiente');
            rationale.negotiationPoints.push('Discutare suplimentare resurse și backup');
        }

        // Add insights-based points
        if (insights.risks?.length > 0) {
            rationale.negotiationPoints.push(
                ...insights.risks.map(risk => `Adresare risc: ${risk}`)
            );
        }

        return rationale;
    }

    buildContractorQuery(filters) {
        const query = {};

        if (filters.specialties?.length) {
            query.specialties = { $in: filters.specialties };
        }

        if (filters.location) {
            query['address.city'] = filters.location;
        }

        if (filters.minRating) {
            query.rating = { $gte: filters.minRating };
        }

        if (filters.projectSize) {
            query['capabilities.projectSize'] = { $gte: filters.projectSize };
        }

        if (filters.verified === true) {
            query.isVerified = true;
        }

        return query;
    }

    async calculateMarketMetrics(contractors) {
        const totalContractors = contractors.length;
        const avgRating = contractors.reduce((sum, c) => sum + c.rating, 0) / totalContractors;
        const specialtyCounts = this.countSpecialties(contractors);
        const locationCounts = this.countLocations(contractors);
        const priceRanges = this.calculatePriceRanges(contractors);

        return {
            totalContractors,
            avgRating,
            specialtyCounts,
            locationCounts,
            priceRanges,
            competitionLevel: this.assessCompetitionLevel(contractors)
        };
    }

    countSpecialties(contractors) {
        const counts = {};
        contractors.forEach(contractor => {
            contractor.specialties.forEach(specialty => {
                counts[specialty] = (counts[specialty] || 0) + 1;
            });
        });
        return counts;
    }

    countLocations(contractors) {
        const counts = {};
        contractors.forEach(contractor => {
            const city = contractor.address.city;
            counts[city] = (counts[city] || 0) + 1;
        });
        return counts;
    }

    calculatePriceRanges(contractors) {
        const ranges = {
            low: { min: Infinity, max: 0, count: 0 },
            medium: { min: Infinity, max: 0, count: 0 },
            high: { min: Infinity, max: 0, count: 0 }
        };

        contractors.forEach(contractor => {
            const avgPrice = contractor.pricing.averageRate;
            let range;

            if (avgPrice < 100) {
                range = ranges.low;
            } else if (avgPrice < 200) {
                range = ranges.medium;
            } else {
                range = ranges.high;
            }

            range.min = Math.min(range.min, avgPrice);
            range.max = Math.max(range.max, avgPrice);
            range.count++;
        });

        return ranges;
    }

    assessCompetitionLevel(contractors) {
        const specialtyCounts = this.countSpecialties(contractors);
        const maxContractors = Math.max(...Object.values(specialtyCounts));
        const avgContractors = Object.values(specialtyCounts)
            .reduce((a, b) => a + b, 0) / Object.keys(specialtyCounts).length;

        if (maxContractors <= 3) return 'low';
        if (maxContractors <= 7) return 'medium';
        return 'high';
    }

    async generateMarketRecommendations(metrics) {
        const prompt = `Generează recomandări bazate pe aceste date de piață:

${JSON.stringify(metrics, null, 2)}

Returnează un JSON cu:
1. Oportunități identificate
2. Strategii de selecție firme
3. Riscuri de piață
4. Recomandări de preț`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în analiza pieței de construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    async validateBid(bidData) {
        const errors = [];

        // Check required fields
        if (!bidData.amount) errors.push('Suma ofertei este obligatorie');
        if (!bidData.timeline) errors.push('Timeline-ul este obligatoriu');
        if (!bidData.materials) errors.push('Lista de materiale este obligatorie');
        if (!bidData.team) errors.push('Detaliile echipei sunt obligatorii');

        // Validate amount
        if (bidData.amount <= 0) {
            errors.push('Suma ofertei trebuie să fie pozitivă');
        }

        // Validate timeline
        if (bidData.timeline.start >= bidData.timeline.end) {
            errors.push('Data de început trebuie să fie înainte de data de sfârșit');
        }

        // Validate materials
        if (!Array.isArray(bidData.materials) || bidData.materials.length === 0) {
            errors.push('Lista de materiale trebuie să conțină cel puțin un material');
        }

        // Validate team
        if (!Array.isArray(bidData.team) || bidData.team.length === 0) {
            errors.push('Echipa trebuie să conțină cel puțin un membru');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    async checkContractorEligibility(contractorId, projectId) {
        const contractor = await mongoose.model('Company').findById(contractorId);
        if (!contractor) {
            return {
                isEligible: false,
                reason: 'Firma nu există'
            };
        }

        // Check verification status
        if (!contractor.isVerified) {
            return {
                isEligible: false,
                reason: 'Firma nu este verificată'
            };
        }

        // Check rating
        if (contractor.rating < 4.0) {
            return {
                isEligible: false,
                reason: 'Rating-ul minim necesar este 4.0'
            };
        }

        // Check active projects capacity
        const activeProjects = await mongoose.model('Project').countDocuments({
            contractorId,
            status: { $in: ['in_progress', 'pending'] }
        });

        if (activeProjects >= contractor.capabilities.maxProjects) {
            return {
                isEligible: false,
                reason: 'Firma a atins numărul maxim de proiecte active'
            };
        }

        // Check project requirements match
        const project = await mongoose.model('Project').findById(projectId);
        if (!this.matchesProjectRequirements(contractor, project)) {
            return {
                isEligible: false,
                reason: 'Firma nu îndeplinește cerințele proiectului'
            };
        }

        return { isEligible: true };
    }

    matchesProjectRequirements(contractor, project) {
        // Check specialties
        const hasRequiredSpecialties = project.requirements.specialties.every(
            specialty => contractor.specialties.includes(specialty)
        );
        if (!hasRequiredSpecialties) return false;

        // Check project size
        if (project.budget.max > contractor.capabilities.projectSize) return false;

        // Check location
        const projectLocation = project.location.city;
        if (!contractor.serviceAreas.includes(projectLocation)) return false;

        return true;
    }

    async analyzeBidCompetitiveness(bid, projectId) {
        // Get project details
        const project = await mongoose.model('Project').findById(projectId);

        // Get other bids for comparison
        const otherBids = await mongoose.model('Bid')
            .find({
                projectId,
                _id: { $ne: bid._id }
            })
            .select('amount timeline materials team');

        // Calculate metrics
        const metrics = {
            avgBidAmount: this.calculateAverageBid(otherBids),
            timelineVariance: this.calculateTimelineVariance(bid, otherBids),
            materialsComparison: this.compareMaterials(bid, otherBids),
            teamComparison: this.compareTeams(bid, otherBids)
        };

        // Generate recommendations
        const recommendations = await this.generateBidRecommendations(bid, metrics, project);

        return {
            metrics,
            competitiveness: this.assessCompetitiveness(metrics),
            recommendations
        };
    }

    calculateAverageBid(bids) {
        if (bids.length === 0) return null;
        return bids.reduce((sum, b) => sum + b.amount, 0) / bids.length;
    }

    calculateTimelineVariance(bid, otherBids) {
        if (otherBids.length === 0) return null;

        const bidDuration = (bid.timeline.end - bid.timeline.start) / (1000 * 60 * 60 * 24);
        const otherDurations = otherBids.map(b => 
            (b.timeline.end - b.timeline.start) / (1000 * 60 * 60 * 24)
        );
        const avgDuration = otherDurations.reduce((a, b) => a + b) / otherDurations.length;

        return ((bidDuration - avgDuration) / avgDuration) * 100;
    }

    compareMaterials(bid, otherBids) {
        const comparison = {
            coverage: this.compareMaterialsCoverage(bid, otherBids),
            quality: this.compareMaterialsQuality(bid, otherBids),
            pricing: this.compareMaterialsPricing(bid, otherBids)
        };

        return {
            ...comparison,
            score: (comparison.coverage + comparison.quality + comparison.pricing) / 3
        };
    }

    compareMaterialsCoverage(bid, otherBids) {
        if (otherBids.length === 0) return 100;

        const avgMaterialsCount = otherBids.reduce(
            (sum, b) => sum + b.materials.length, 0
        ) / otherBids.length;

        return (bid.materials.length / avgMaterialsCount) * 100;
    }

    compareMaterialsQuality(bid, otherBids) {
        if (otherBids.length === 0) return 100;

        // Calculate quality score based on brand reputation and specifications
        const bidQualityScore = this.calculateMaterialsQualityScore(bid.materials);
        const otherQualityScores = otherBids.map(b => 
            this.calculateMaterialsQualityScore(b.materials)
        );
        const avgQualityScore = otherQualityScores.reduce((a, b) => a + b) / 
            otherQualityScores.length;

        return (bidQualityScore / avgQualityScore) * 100;
    }

    calculateMaterialsQualityScore(materials) {
        return materials.reduce((score, material) => {
            let materialScore = 0;
            
            // Brand reputation
            if (material.brand?.reputation === 'high') materialScore += 3;
            else if (material.brand?.reputation === 'medium') materialScore += 2;
            else materialScore += 1;

            // Specifications
            if (material.specifications?.quality === 'premium') materialScore += 3;
            else if (material.specifications?.quality === 'standard') materialScore += 2;
            else materialScore += 1;

            // Certifications
            materialScore += (material.certifications?.length || 0) * 0.5;

            return score + materialScore;
        }, 0) / materials.length;
    }

    compareMaterialsPricing(bid, otherBids) {
        if (otherBids.length === 0) return 100;

        const bidTotalMaterialsCost = bid.materials.reduce(
            (sum, m) => sum + (m.unitPrice * m.quantity), 0
        );

        const otherMaterialsCosts = otherBids.map(b =>
            b.materials.reduce((sum, m) => sum + (m.unitPrice * m.quantity), 0)
        );

        const avgMaterialsCost = otherMaterialsCosts.reduce((a, b) => a + b) / 
            otherMaterialsCosts.length;

        // Lower cost is better, but not too low (might indicate poor quality)
        const ratio = bidTotalMaterialsCost / avgMaterialsCost;
        if (ratio < 0.7) return 70; // Too cheap
        if (ratio > 1.3) return 70; // Too expensive
        return 100 - Math.abs(1 - ratio) * 100; // Perfect score at ratio = 1
    }

    compareTeams(bid, otherBids) {
        if (otherBids.length === 0) return null;

        const comparison = {
            size: this.compareTeamSize(bid, otherBids),
            experience: this.compareTeamExperience(bid, otherBids),
            skills: this.compareTeamSkills(bid, otherBids),
            certifications: this.compareTeamCertifications(bid, otherBids)
        };

        return {
            ...comparison,
            score: Object.values(comparison).reduce((a, b) => a + b) / 4
        };
    }

    compareTeamSize(bid, otherBids) {
        const avgTeamSize = otherBids.reduce(
            (sum, b) => sum + b.team.length, 0
        ) / otherBids.length;

        const ratio = bid.team.length / avgTeamSize;
        return 100 - Math.abs(1 - ratio) * 50; // Perfect score at ratio = 1
    }

    compareTeamExperience(bid, otherBids) {
        const bidAvgExp = bid.team.reduce(
            (sum, member) => sum + member.yearsExperience, 0
        ) / bid.team.length;

        const otherAvgExp = otherBids.reduce((sum, b) => {
            const teamExp = b.team.reduce(
                (tSum, member) => tSum + member.yearsExperience, 0
            ) / b.team.length;
            return sum + teamExp;
        }, 0) / otherBids.length;

        const ratio = bidAvgExp / otherAvgExp;
        return Math.min(100, ratio * 100);
    }

    compareTeamSkills(bid, otherBids) {
        const bidSkills = new Set(
            bid.team.flatMap(member => member.skills)
        );

        const avgOtherSkills = otherBids.reduce((sum, b) => {
            const skills = new Set(b.team.flatMap(member => member.skills));
            return sum + skills.size;
        }, 0) / otherBids.length;

        const ratio = bidSkills.size / avgOtherSkills;
        return Math.min(100, ratio * 100);
    }

    compareTeamCertifications(bid, otherBids) {
        const bidCerts = new Set(
            bid.team.flatMap(member => member.certifications)
        );

        const avgOtherCerts = otherBids.reduce((sum, b) => {
            const certs = new Set(b.team.flatMap(member => member.certifications));
            return sum + certs.size;
        }, 0) / otherBids.length;

        const ratio = bidCerts.size / avgOtherCerts;
        return Math.min(100, ratio * 100);
    }

    async generateBidRecommendations(bid, metrics, project) {
        const prompt = `Generează recomandări pentru această ofertă:

Ofertă: ${JSON.stringify(bid, null, 2)}
Metrici: ${JSON.stringify(metrics, null, 2)}
Proiect: ${JSON.stringify(project, null, 2)}

Returnează un JSON cu:
1. Puncte tari
2. Puncte slabe
3. Oportunități de îmbunătățire
4. Sugestii de preț
5. Recomandări pentru echipă
6. Strategii de diferențiere`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în analiza ofertelor de construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    assessCompetitiveness(metrics) {
        let score = 0;
        let maxScore = 0;

        // Price competitiveness (30%)
        if (metrics.avgBidAmount !== null) {
            maxScore += 30;
            const priceRatio = metrics.bid.amount / metrics.avgBidAmount;
            if (priceRatio <= 0.9) score += 30;
            else if (priceRatio <= 1.1) score += 20;
            else score += 10;
        }

        // Timeline competitiveness (25%)
        if (metrics.timelineVariance !== null) {
            maxScore += 25;
            if (metrics.timelineVariance <= -10) score += 25; // At least 10% faster
            else if (metrics.timelineVariance <= 0) score += 20;
            else if (metrics.timelineVariance <= 10) score += 15;
            else score += 10;
        }

        // Materials comparison (25%)
        if (metrics.materialsComparison) {
            maxScore += 25;
            score += (metrics.materialsComparison.score / 100) * 25;
        }

        // Team comparison (20%)
        if (metrics.teamComparison) {
            maxScore += 20;
            score += (metrics.teamComparison.score / 100) * 20;
        }

        const finalScore = maxScore > 0 ? (score / maxScore) * 100 : 0;

        return {
            score: finalScore,
            level: finalScore >= 80 ? 'high' : 
                  finalScore >= 60 ? 'medium' : 'low',
            details: {
                price: metrics.avgBidAmount !== null ? 
                    (metrics.bid.amount / metrics.avgBidAmount) * 100 : null,
                timeline: metrics.timelineVariance,
                materials: metrics.materialsComparison?.score,
                team: metrics.teamComparison?.score
            }
        };
    }

    async validateEvaluation(evaluationData) {
        const errors = [];

        // Check required fields
        if (!evaluationData.projectId) {
            errors.push('ID-ul proiectului este obligatoriu');
        }

        if (!evaluationData.ratings) {
            errors.push('Evaluările sunt obligatorii');
        } else {
            // Validate ratings structure
            const requiredCategories = [
                'quality',
                'timeliness',
                'communication',
                'professionalism',
                'value'
            ];

            requiredCategories.forEach(category => {
                if (typeof evaluationData.ratings[category] !== 'number' ||
                    evaluationData.ratings[category] < 1 ||
                    evaluationData.ratings[category] > 5) {
                    errors.push(`Rating invalid pentru categoria ${category}`);
                }
            });
        }

        // Validate comments
        if (evaluationData.comments && 
            typeof evaluationData.comments !== 'string') {
            errors.push('Comentariile trebuie să fie text');
        }

        // Validate evidence
        if (evaluationData.evidence) {
            if (!Array.isArray(evaluationData.evidence)) {
                errors.push('Dovezile trebuie să fie un array');
            } else {
                evaluationData.evidence.forEach((item, index) => {
                    if (!item.type || !item.url) {
                        errors.push(`Dovada ${index + 1} nu are tip sau URL`);
                    }
                });
            }
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    async updateContractorReputation(contractorId) {
        const contractor = await mongoose.model('Company').findById(contractorId);
        if (!contractor) return;

        // Get all evaluations
        const evaluations = await mongoose.model('Evaluation')
            .find({ contractorId })
            .sort('-submittedAt');

        // Calculate new reputation score
        const reputationScore = calculateReputationScore(evaluations);

        // Update contractor
        contractor.reputationScore = reputationScore;
        await contractor.save();

        return reputationScore;
    }

    async generateEvaluationInsights(evaluation) {
        const prompt = `Generează insights pentru această evaluare:

${JSON.stringify(evaluation, null, 2)}

Returnează un JSON cu:
1. Puncte forte identificate
2. Arii de îmbunătățit
3. Tendințe (dacă există evaluări anterioare)
4. Recomandări pentru contractor
5. Impact asupra reputației`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în analiza performanței în construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    async getContractorReputation(contractorId) {
        const contractor = await mongoose.model('Company')
            .findById(contractorId)
            .select('reputationScore');
        
        return contractor?.reputationScore;
    }
}

module.exports = new ContractorMarketplaceService();
