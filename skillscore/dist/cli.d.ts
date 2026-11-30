#!/usr/bin/env node
export declare class CliError extends Error {
    constructor(message: string);
}
export declare class SkillScoreCli {
    private program;
    private packageInfo;
    constructor();
    private loadPackageInfo;
    private setupCommand;
    run(args?: string[]): Promise<void>;
    /** Run without process.exit — throws CliError on failure. Useful for testing. */
    runParsed(args: string[]): Promise<void>;
    private executeScore;
    private executeSingleScore;
    private executeBatchScore;
    private printComparisonTable;
    private isGitHubUrl;
    private parseGitHubUrl;
    private cloneGitHubUrl;
    private resolveSkillPath;
    private handleError;
}
//# sourceMappingURL=cli.d.ts.map