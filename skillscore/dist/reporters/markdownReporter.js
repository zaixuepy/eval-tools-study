"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarkdownReporter = void 0;
const fs = __importStar(require("fs-extra"));
const path = __importStar(require("path"));
function readVersion() {
    try {
        return JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'package.json'), 'utf-8')).version;
    }
    catch {
        return '0.0.0';
    }
}
const VERSION = readVersion();
class MarkdownReporter {
    generateReport(score) {
        const lines = [];
        // Header
        lines.push('# 📊 SkillScore Evaluation Report');
        lines.push('');
        // Skill Info
        lines.push('## 📋 Skill Information');
        lines.push('');
        lines.push(`**Name:** ${score.skill.name}`);
        lines.push(`**Path:** \`${score.skill.skillPath}\``);
        if (score.skill.description) {
            lines.push(`**Description:** ${score.skill.description}`);
        }
        lines.push(`**Files:** ${score.skill.structure.totalFiles} files`);
        lines.push(`**SKILL.md:** ${score.skill.structure.hasSkillMd ? '✅ Present' : '❌ Missing'}`);
        lines.push('');
        // Overall Score
        lines.push('## 🎯 Overall Score');
        lines.push('');
        const gradeEmoji = this.getGradeEmoji(score.letterGrade);
        lines.push(`### ${gradeEmoji} Grade: ${score.letterGrade}`);
        lines.push('');
        lines.push(`**Score:** ${score.percentage.toFixed(1)}% (${score.totalScore.toFixed(1)}/${score.maxTotalScore.toFixed(1)} points)`);
        lines.push('');
        // Progress bar
        const progressBar = this.createMarkdownProgressBar(score.percentage);
        lines.push(progressBar);
        lines.push('');
        // Category Breakdown
        lines.push('## 📝 Category Breakdown');
        lines.push('');
        // Summary table
        lines.push('| Category | Score | Percentage | Weight | Weighted Score |');
        lines.push('|----------|-------|------------|--------|----------------|');
        for (const cat of score.categoryScores) {
            const emoji = this.getScoreEmoji(cat.percentage);
            lines.push(`| ${emoji} ${cat.category.name} | ${cat.score}/${cat.maxScore} | ${cat.percentage.toFixed(1)}% | ${(cat.category.weight * 100).toFixed(0)}% | ${cat.weightedScore.toFixed(2)} |`);
        }
        lines.push('');
        // Detailed category analysis
        for (const cat of score.categoryScores) {
            lines.push(this.formatCategoryDetails(cat));
            lines.push('');
        }
        // Summary and Recommendations
        lines.push('## 📈 Summary & Recommendations');
        lines.push('');
        const strengths = score.categoryScores
            .filter(cat => cat.percentage >= 80)
            .map(cat => cat.category.name);
        const needsImprovement = score.categoryScores
            .filter(cat => cat.percentage < 60)
            .map(cat => cat.category.name);
        const moderate = score.categoryScores
            .filter(cat => cat.percentage >= 60 && cat.percentage < 80)
            .map(cat => cat.category.name);
        if (strengths.length > 0) {
            lines.push('### ✅ Strengths');
            lines.push('');
            for (const strength of strengths) {
                lines.push(`- ${strength}`);
            }
            lines.push('');
        }
        if (moderate.length > 0) {
            lines.push('### 🔄 Good but Could Improve');
            lines.push('');
            for (const mod of moderate) {
                lines.push(`- ${mod}`);
            }
            lines.push('');
        }
        if (needsImprovement.length > 0) {
            lines.push('### ❌ Needs Improvement');
            lines.push('');
            for (const weakness of needsImprovement) {
                lines.push(`- ${weakness}`);
            }
            lines.push('');
        }
        // Action Items
        lines.push('### 🎯 Action Items');
        lines.push('');
        const failedFindings = score.categoryScores
            .flatMap(cat => cat.findings.filter(f => f.type === 'fail'))
            .slice(0, 5);
        if (failedFindings.length > 0) {
            lines.push('Priority fixes:');
            lines.push('');
            for (const finding of failedFindings) {
                lines.push(`1. ${finding.message}`);
            }
        }
        else {
            lines.push('🎉 No critical issues found! Consider the improvement suggestions above.');
        }
        lines.push('');
        // Footer
        lines.push('---');
        lines.push('');
        lines.push(`*Generated by SkillScore v${VERSION} on ${score.timestamp.toLocaleString()}*`);
        lines.push('');
        return lines.join('\n');
    }
    formatCategoryDetails(cat) {
        const lines = [];
        const emoji = this.getScoreEmoji(cat.percentage);
        lines.push(`### ${emoji} ${cat.category.name} (${cat.percentage.toFixed(1)}%)`);
        lines.push('');
        lines.push(`**Weight:** ${(cat.category.weight * 100).toFixed(0)}% | **Score:** ${cat.score}/${cat.maxScore} | **Weighted Score:** ${cat.weightedScore.toFixed(2)}`);
        lines.push('');
        lines.push(`*${cat.category.description}*`);
        lines.push('');
        if (cat.findings.length > 0) {
            lines.push('**Findings:**');
            lines.push('');
            const groupedFindings = {
                pass: cat.findings.filter(f => f.type === 'pass'),
                fail: cat.findings.filter(f => f.type === 'fail'),
                warning: cat.findings.filter(f => f.type === 'warning'),
                info: cat.findings.filter(f => f.type === 'info')
            };
            if (groupedFindings.pass.length > 0) {
                lines.push('✅ **Passed:**');
                for (const finding of groupedFindings.pass) {
                    lines.push(`- ${finding.message} (+${finding.points} points)`);
                }
                lines.push('');
            }
            if (groupedFindings.fail.length > 0) {
                lines.push('❌ **Failed:**');
                for (const finding of groupedFindings.fail) {
                    lines.push(`- ${finding.message}`);
                }
                lines.push('');
            }
            if (groupedFindings.warning.length > 0) {
                lines.push('⚠️ **Warnings:**');
                for (const finding of groupedFindings.warning) {
                    lines.push(`- ${finding.message}${finding.points > 0 ? ` (+${finding.points} points)` : ''}`);
                }
                lines.push('');
            }
            if (groupedFindings.info.length > 0) {
                lines.push('ℹ️ **Info:**');
                for (const finding of groupedFindings.info) {
                    lines.push(`- ${finding.message}`);
                }
                lines.push('');
            }
        }
        return lines.join('\n');
    }
    getScoreEmoji(percentage) {
        if (percentage >= 90)
            return '🟢';
        if (percentage >= 80)
            return '🔵';
        if (percentage >= 70)
            return '🟡';
        if (percentage >= 60)
            return '🟠';
        return '🔴';
    }
    getGradeEmoji(grade) {
        if (grade.startsWith('A'))
            return '🏆';
        if (grade.startsWith('B'))
            return '🥉';
        if (grade.startsWith('C'))
            return '🟨';
        if (grade.startsWith('D'))
            return '🟧';
        return '🟥';
    }
    createMarkdownProgressBar(percentage) {
        const width = 20;
        const filled = Math.round((percentage / 100) * width);
        const empty = width - filled;
        const bar = '█'.repeat(filled) + '░'.repeat(empty);
        return `\`${bar}\` ${percentage.toFixed(1)}%`;
    }
}
exports.MarkdownReporter = MarkdownReporter;
//# sourceMappingURL=markdownReporter.js.map