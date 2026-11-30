import { SkillScore, Reporter } from '../scorer';
export interface JsonReport {
    skillName: string;
    skillPath: string;
    description: string;
    overallScore: {
        percentage: number;
        letterGrade: string;
        totalScore: number;
        maxScore: number;
    };
    categories: {
        id: string;
        name: string;
        description: string;
        weight: number;
        score: number;
        maxScore: number;
        percentage: number;
        weightedScore: number;
        findings: {
            type: 'pass' | 'fail' | 'warning' | 'info';
            message: string;
            points: number;
        }[];
    }[];
    metadata: {
        timestamp: string;
        version: string;
        fileCount: number;
        hasSkillMd: boolean;
    };
}
export declare class JsonReporter implements Reporter {
    generateReport(score: SkillScore): string;
}
//# sourceMappingURL=jsonReporter.d.ts.map