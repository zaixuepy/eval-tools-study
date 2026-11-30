export interface ParsedSkill {
    skillPath: string;
    skillMdExists: boolean;
    skillMdContent: string;
    name: string;
    description: string;
    files: string[];
    metadata: Record<string, unknown>;
    structure: FileStructure;
    frontmatter: Record<string, unknown>;
    bodyContent: string;
    bodyLineCount: number;
    nameSource: 'frontmatter' | 'heading' | 'fallback';
    descriptionSource: 'frontmatter' | 'inline' | 'inferred' | 'none';
    referencedFiles: string[];
}
export interface FileStructure {
    hasSkillMd: boolean;
    hasReadme: boolean;
    hasPackageJson: boolean;
    hasScripts: boolean;
    totalFiles: number;
    directories: string[];
    fileTypes: {
        [ext: string]: number;
    };
}
export declare class SkillParser {
    parseSkill(skillPath: string): Promise<ParsedSkill>;
    private getAllFiles;
    private analyzeStructure;
    private parseFrontmatter;
    private stripFrontmatter;
    private extractReferencedFiles;
    private extractNameWithSource;
    private extractDescriptionWithSource;
}
//# sourceMappingURL=skillParser.d.ts.map