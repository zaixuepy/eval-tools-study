import { SkillScore, Reporter } from '../scorer';
export declare class MarkdownReporter implements Reporter {
    generateReport(score: SkillScore): string;
    private formatCategoryDetails;
    private getScoreEmoji;
    private getGradeEmoji;
    private createMarkdownProgressBar;
}
//# sourceMappingURL=markdownReporter.d.ts.map