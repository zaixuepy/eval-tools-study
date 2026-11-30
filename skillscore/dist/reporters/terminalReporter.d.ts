import { SkillScore, Reporter } from '../scorer';
export declare class TerminalReporter implements Reporter {
    generateReport(score: SkillScore, verbose?: boolean): string;
    private formatCategory;
    private formatFinding;
    private getFindingIcon;
    private getFindingColor;
    private getScoreColor;
    private getGradeColor;
    private createProgressBar;
}
//# sourceMappingURL=terminalReporter.d.ts.map