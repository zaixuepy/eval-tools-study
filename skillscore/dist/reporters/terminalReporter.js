"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TerminalReporter = void 0;
const chalk_1 = __importDefault(require("chalk"));
class TerminalReporter {
    generateReport(score, verbose = false) {
        const lines = [];
        // Header
        lines.push('');
        lines.push(chalk_1.default.bold.blue('📊 SKILLSCORE EVALUATION REPORT'));
        lines.push(chalk_1.default.gray('='.repeat(60)));
        lines.push('');
        // Skill Info
        lines.push(chalk_1.default.bold(`📋 Skill: ${score.skill.name}`));
        if (score.skill.description) {
            lines.push(chalk_1.default.gray(`   ${score.skill.description}`));
        }
        lines.push(chalk_1.default.gray(`   Path: ${score.skill.skillPath}`));
        lines.push('');
        // Overall Score
        const gradeColor = this.getGradeColor(score.letterGrade);
        lines.push(chalk_1.default.bold('🎯 OVERALL SCORE'));
        lines.push(`   ${gradeColor(score.letterGrade)} - ${chalk_1.default.bold(score.percentage.toFixed(1))}% (${score.totalScore.toFixed(1)}/${score.maxTotalScore.toFixed(1)} points)`);
        lines.push('');
        // Category Breakdown
        lines.push(chalk_1.default.bold('📝 CATEGORY BREAKDOWN'));
        lines.push(chalk_1.default.gray('-'.repeat(60)));
        for (const cat of score.categoryScores) {
            lines.push(this.formatCategory(cat, verbose));
            lines.push('');
        }
        // Summary
        lines.push(chalk_1.default.bold('📈 SUMMARY'));
        lines.push(chalk_1.default.gray('-'.repeat(60)));
        const strengths = score.categoryScores
            .filter(cat => cat.percentage >= 80)
            .map(cat => cat.category.name);
        const weaknesses = score.categoryScores
            .filter(cat => cat.percentage < 60)
            .map(cat => cat.category.name);
        if (strengths.length > 0) {
            lines.push(chalk_1.default.green(`✅ Strengths: ${strengths.join(', ')}`));
        }
        if (weaknesses.length > 0) {
            lines.push(chalk_1.default.red(`❌ Areas for improvement: ${weaknesses.join(', ')}`));
        }
        lines.push('');
        lines.push(chalk_1.default.gray(`Generated: ${score.timestamp.toLocaleString()}`));
        lines.push('');
        return lines.join('\n');
    }
    formatCategory(cat, verbose = false) {
        const lines = [];
        const percentage = cat.percentage;
        const color = this.getScoreColor(percentage);
        // Category header
        const bar = this.createProgressBar(percentage);
        lines.push(`${color(cat.category.name)} ${bar} ${color(percentage.toFixed(1))}%`);
        lines.push(chalk_1.default.gray(`   ${cat.category.description}`));
        lines.push(chalk_1.default.gray(`   Score: ${cat.score}/${cat.maxScore} (weight: ${(cat.category.weight * 100).toFixed(0)}%)`));
        // Findings
        if (cat.findings.length > 0) {
            let findingsToShow;
            if (verbose) {
                // Show all findings in verbose mode
                findingsToShow = cat.findings;
            }
            else {
                // Show only important findings, truncated
                findingsToShow = cat.findings
                    .filter(f => f.type === 'fail' || (f.type === 'pass' && f.points > 0))
                    .slice(0, 3);
            }
            for (const finding of findingsToShow) {
                lines.push(`   ${this.formatFinding(finding)}`);
            }
            if (!verbose && cat.findings.length > findingsToShow.length) {
                const remaining = cat.findings.length - findingsToShow.length;
                lines.push(chalk_1.default.gray(`   ... ${remaining} more finding${remaining > 1 ? 's' : ''} (use --verbose to see all)`));
            }
        }
        return lines.join('\n');
    }
    formatFinding(finding) {
        const icon = this.getFindingIcon(finding.type);
        const color = this.getFindingColor(finding.type);
        const points = finding.points > 0 ? ` (+${finding.points})` : '';
        return `${icon} ${color(finding.message)}${points}`;
    }
    getFindingIcon(type) {
        switch (type) {
            case 'pass': return chalk_1.default.green('✓');
            case 'fail': return chalk_1.default.red('✗');
            case 'warning': return chalk_1.default.yellow('⚠');
            case 'info': return chalk_1.default.blue('ℹ');
            default: return '•';
        }
    }
    getFindingColor(type) {
        switch (type) {
            case 'pass': return chalk_1.default.green;
            case 'fail': return chalk_1.default.red;
            case 'warning': return chalk_1.default.yellow;
            case 'info': return chalk_1.default.blue;
            default: return chalk_1.default.gray;
        }
    }
    getScoreColor(percentage) {
        if (percentage >= 80)
            return chalk_1.default.green;
        if (percentage >= 60)
            return chalk_1.default.yellow;
        return chalk_1.default.red;
    }
    getGradeColor(grade) {
        if (grade.startsWith('A'))
            return chalk_1.default.green.bold;
        if (grade.startsWith('B'))
            return chalk_1.default.blue.bold;
        if (grade.startsWith('C'))
            return chalk_1.default.yellow.bold;
        if (grade.startsWith('D'))
            return chalk_1.default.magenta.bold;
        return chalk_1.default.red.bold;
    }
    createProgressBar(percentage, width = 20) {
        const filled = Math.round((percentage / 100) * width);
        const empty = width - filled;
        const bar = '█'.repeat(filled) + '░'.repeat(empty);
        if (percentage >= 80)
            return chalk_1.default.green(bar);
        if (percentage >= 60)
            return chalk_1.default.yellow(bar);
        return chalk_1.default.red(bar);
    }
}
exports.TerminalReporter = TerminalReporter;
//# sourceMappingURL=terminalReporter.js.map