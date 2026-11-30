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
exports.JsonReporter = void 0;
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
class JsonReporter {
    generateReport(score) {
        const report = {
            skillName: score.skill.name,
            skillPath: score.skill.skillPath,
            description: score.skill.description,
            overallScore: {
                percentage: Math.round(score.percentage * 100) / 100,
                letterGrade: score.letterGrade,
                totalScore: Math.round(score.totalScore * 100) / 100,
                maxScore: Math.round(score.maxTotalScore * 100) / 100
            },
            categories: score.categoryScores.map(cat => ({
                id: cat.category.id,
                name: cat.category.name,
                description: cat.category.description,
                weight: cat.category.weight,
                score: Math.round(cat.score * 100) / 100,
                maxScore: cat.maxScore,
                percentage: Math.round(cat.percentage * 100) / 100,
                weightedScore: Math.round(cat.weightedScore * 100) / 100,
                findings: cat.findings.map(finding => ({
                    type: finding.type,
                    message: finding.message,
                    points: finding.points
                }))
            })),
            metadata: {
                timestamp: score.timestamp.toISOString(),
                version: VERSION,
                fileCount: score.skill.structure.totalFiles,
                hasSkillMd: score.skill.structure.hasSkillMd
            }
        };
        return JSON.stringify(report, null, 2);
    }
}
exports.JsonReporter = JsonReporter;
//# sourceMappingURL=jsonReporter.js.map