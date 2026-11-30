export interface ScoringCategory {
    id: string;
    name: string;
    description: string;
    weight: number;
    maxScore: number;
}
export declare const SCORING_CATEGORIES: ScoringCategory[];
export declare function getLetterGrade(score: number): string;
//# sourceMappingURL=rubric.d.ts.map