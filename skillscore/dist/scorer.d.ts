import { ParsedSkill } from './parsers/skillParser';
import { ScoringCategory } from './rubric';
export interface CategoryScore {
    category: ScoringCategory;
    score: number;
    maxScore: number;
    percentage: number;
    findings: Finding[];
    weightedScore: number;
}
export interface Finding {
    type: 'pass' | 'fail' | 'warning' | 'info';
    message: string;
    points: number;
}
export interface Reporter {
    generateReport(score: SkillScore): string;
}
export interface SkillScore {
    skill: ParsedSkill;
    categoryScores: CategoryScore[];
    totalScore: number;
    maxTotalScore: number;
    percentage: number;
    letterGrade: string;
    timestamp: Date;
}
export declare class SkillScorer {
    scoreSkill(skill: ParsedSkill): Promise<SkillScore>;
    private scoreCategory;
    private scoreIdentity;
    private scoreConciseness;
    private scoreClarity;
    private scoreRouting;
    private scoreRobustness;
    private scoreSafety;
    private scorePortability;
    private findHardcodedPaths;
}
//# sourceMappingURL=scorer.d.ts.map