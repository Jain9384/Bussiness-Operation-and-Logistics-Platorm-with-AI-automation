const cron = require('node-cron');
const riskDetection = require('../services/riskDetection');
const alertGeneration = require('../services/alertGeneration');
const alertEscalation = require('../services/alertEscalation');
const logger = require('../utils/logger');

/**
 * Risk Monitoring Jobs
 * Scheduled tasks for automated risk detection and alert escalation
 * 
 * Schedule:
 * - Every 15 minutes: Scan for all risk types
 * - Every 30 minutes: Check for escalation
 * - Hourly: Generate risk summary report
 * - Daily: Archive resolved risks
 */

class RiskMonitoringJobs {
    constructor() {
        this.jobs = [];
        this.isRunning = false;
        this.jobLocks = new Map(); // Prevent overlapping runs
    }

    /**
     * Start all scheduled jobs
     */
    start() {
        if (this.isRunning) {
            logger.warn('Risk monitoring jobs already running');
            return;
        }

        logger.info('Starting risk monitoring jobs...');

        // Every 15 minutes - Risk detection scan
        const riskScanJob = cron.schedule('*/15 * * * *', async () => {
            await this.runWithLock('risk_scan', async () => {
                await this.runRiskScan();
            });
        }, {
            scheduled: true,
            timezone: "America/New_York"
        });
        this.jobs.push({ name: 'risk_scan', job: riskScanJob });

        // Every 30 minutes - Escalation check
        const escalationJob = cron.schedule('*/30 * * * *', async () => {
            await this.runWithLock('escalation_check', async () => {
                await this.checkEscalation();
            });
        }, {
            scheduled: true,
            timezone: "America/New_York"
        });
        this.jobs.push({ name: 'escalation_check', job: escalationJob });

        // Hourly - Risk summary
        const summaryJob = cron.schedule('0 * * * *', async () => {
            await this.runWithLock('risk_summary', async () => {
                await this.generateRiskSummary();
            });
        }, {
            scheduled: true,
            timezone: "America/New_York"
        });
        this.jobs.push({ name: 'risk_summary', job: summaryJob });

        // Daily at 2 AM - Archive resolved risks
        const archiveJob = cron.schedule('0 2 * * *', async () => {
            await this.runWithLock('archive_risks', async () => {
                await this.archiveResolvedRisks();
            });
        }, {
            scheduled: true,
            timezone: "America/New_York"
        });
        this.jobs.push({ name: 'archive_risks', job: archiveJob });

        this.isRunning = true;
        logger.info(`Started ${this.jobs.length} risk monitoring jobs`);
    }

    /**
     * Stop all jobs
     */
    stop() {
        this.jobs.forEach(({ name, job }) => {
            job.stop();
            logger.info(`Stopped job: ${name}`);
        });
        this.jobs = [];
        this.isRunning = false;
    }

    /**
     * Run job with lock to prevent overlapping
     */
    async runWithLock(jobName, jobFunction) {
        if (this.jobLocks.get(jobName)) {
            logger.warn(`Job ${jobName} already running, skipping`);
            return;
        }

        this.jobLocks.set(jobName, true);

        try {
            await jobFunction();
        } catch (error) {
            logger.error(`Error in job ${jobName}:`, error);
        } finally {
            this.jobLocks.set(jobName, false);
        }
    }

    /**
     * Run risk detection scan
     */
    async runRiskScan() {
        try {
            logger.info('Running scheduled risk detection scan...');

            // Detect all risks
            const result = await riskDetection.detectAllRisks();

            // Generate alerts for new risks
            const alerts = await alertGeneration.generateAlertsForActiveRisks();

            logger.info(`Risk scan complete: ${result.total_risks} risks detected, ${alerts.length} alerts generated`);
        } catch (error) {
            logger.error('Error in risk scan:', error);
        }
    }

    /**
     * Check for escalation
     */
    async checkEscalation() {
        try {
            logger.info('Checking for alerts needing escalation...');

            const escalated = await alertEscalation.checkAndEscalate();

            logger.info(`Escalation check complete: ${escalated} alerts escalated`);
        } catch (error) {
            logger.error('Error in escalation check:', error);
        }
    }

    /**
     * Generate risk summary report
     */
    async generateRiskSummary() {
        try {
            logger.info('Generating hourly risk summary...');

            const activeRisks = await riskDetection.getActiveRisks();

            const summary = {
                timestamp: new Date(),
                total_active_risks: activeRisks.length,
                by_severity: {
                    high: activeRisks.filter(r => r.severity === 'high').length,
                    medium: activeRisks.filter(r => r.severity === 'medium').length,
                    low: activeRisks.filter(r => r.severity === 'low').length
                },
                by_type: {}
            };

            activeRisks.forEach(r => {
                summary.by_type[r.risk_type] = (summary.by_type[r.risk_type] || 0) + 1;
            });

            logger.info('Risk Summary:', summary);

            // In production, this would:
            // 1. Store summary in database
            // 2. Send to monitoring system
            // 3. Generate dashboard metrics

        } catch (error) {
            logger.error('Error generating risk summary:', error);
        }
    }

    /**
     * Archive resolved risks
     */
    async archiveResolvedRisks() {
        try {
            logger.info('Archiving resolved risks...');

            const { RiskRecord } = require('../models');
            const { Op } = require('sequelize');

            // Find risks resolved more than 30 days ago
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const oldResolvedRisks = await RiskRecord.findAll({
                where: {
                    status: 'resolved',
                    resolved_at: {
                        [Op.lte]: thirtyDaysAgo
                    }
                }
            });

            // In production, this would:
            // 1. Move to archive table
            // 2. Export to data warehouse
            // 3. Delete from active table

            logger.info(`Found ${oldResolvedRisks.length} risks ready for archival`);

        } catch (error) {
            logger.error('Error archiving risks:', error);
        }
    }

    /**
     * Run job manually (for testing)
     */
    async runManual(jobName) {
        logger.info(`Running manual job: ${jobName}`);

        switch (jobName) {
            case 'risk_scan':
                await this.runRiskScan();
                break;
            case 'escalation':
                await this.checkEscalation();
                break;
            case 'summary':
                await this.generateRiskSummary();
                break;
            case 'archive':
                await this.archiveResolvedRisks();
                break;
            default:
                logger.error(`Unknown job: ${jobName}`);
        }
    }
}

module.exports = new RiskMonitoringJobs();
