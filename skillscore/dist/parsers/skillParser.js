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
exports.SkillParser = void 0;
const fs = __importStar(require("fs-extra"));
const path = __importStar(require("path"));
const yaml = __importStar(require("yaml"));
const glob_1 = require("glob");
class SkillParser {
    async parseSkill(skillPath) {
        const absolutePath = path.resolve(skillPath);
        if (!await fs.pathExists(absolutePath)) {
            throw new Error(`Skill path does not exist: ${absolutePath}`);
        }
        const stat = await fs.stat(absolutePath);
        if (!stat.isDirectory()) {
            throw new Error(`Skill path must be a directory: ${absolutePath}`);
        }
        const skillMdPath = path.join(absolutePath, 'SKILL.md');
        const skillMdExists = await fs.pathExists(skillMdPath);
        let skillMdContent = '';
        if (skillMdExists) {
            skillMdContent = await fs.readFile(skillMdPath, 'utf-8');
        }
        const files = await this.getAllFiles(absolutePath);
        const structure = this.analyzeStructure(files);
        const frontmatter = this.parseFrontmatter(skillMdContent);
        const bodyContent = this.stripFrontmatter(skillMdContent);
        const bodyLineCount = bodyContent ? bodyContent.split('\n').length : 0;
        const referencedFiles = this.extractReferencedFiles(skillMdContent);
        const { name, nameSource } = this.extractNameWithSource(skillMdContent, absolutePath, frontmatter);
        const { description, descriptionSource } = this.extractDescriptionWithSource(skillMdContent, frontmatter);
        return {
            skillPath: absolutePath,
            skillMdExists,
            skillMdContent,
            name,
            description,
            files,
            metadata: frontmatter,
            structure,
            frontmatter,
            bodyContent,
            bodyLineCount,
            nameSource,
            descriptionSource,
            referencedFiles
        };
    }
    async getAllFiles(dir) {
        try {
            const files = await (0, glob_1.glob)('**/*', {
                cwd: dir,
                dot: true,
                nodir: true
            });
            return files;
        }
        catch (error) {
            console.warn(`Warning: Could not list files in ${dir}:`, error);
            return [];
        }
    }
    analyzeStructure(files) {
        const fileTypes = {};
        const directories = new Set();
        for (const file of files) {
            const ext = path.extname(file).toLowerCase();
            fileTypes[ext] = (fileTypes[ext] || 0) + 1;
            const dir = path.dirname(file);
            if (dir !== '.') {
                const firstDir = dir.split('/')[0];
                if (firstDir) {
                    directories.add(firstDir);
                }
            }
        }
        return {
            hasSkillMd: files.includes('SKILL.md'),
            hasReadme: files.some(f => f.toLowerCase().startsWith('readme')),
            hasPackageJson: files.includes('package.json'),
            hasScripts: files.some(f => f.endsWith('.py') || f.endsWith('.js') || f.endsWith('.sh')),
            totalFiles: files.length,
            directories: Array.from(directories),
            fileTypes
        };
    }
    parseFrontmatter(content) {
        if (!content)
            return {};
        const match = content.match(/^---\n(.*?)\n---/s);
        if (match && match[1]) {
            try {
                return yaml.parse(match[1]) || {};
            }
            catch {
                return {};
            }
        }
        return {};
    }
    stripFrontmatter(content) {
        if (!content)
            return '';
        return content.replace(/^---\n.*?\n---\n?/s, '');
    }
    extractReferencedFiles(content) {
        if (!content)
            return [];
        // Match markdown links to files: [text](path) where path looks like a file
        const linkPattern = /\[[^\]]*\]\(([^)]+)\)/g;
        const refs = [];
        let match;
        while ((match = linkPattern.exec(content)) !== null) {
            const ref = match[1];
            if (ref && !ref.startsWith('http') && !ref.startsWith('#')) {
                refs.push(ref);
            }
        }
        return refs;
    }
    extractNameWithSource(content, skillPath, frontmatter) {
        if (frontmatter.name && typeof frontmatter.name === 'string') {
            return { name: frontmatter.name, nameSource: 'frontmatter' };
        }
        if (content) {
            const headingMatch = content.match(/^# (.+)$/m);
            if (headingMatch && headingMatch[1]) {
                return { name: headingMatch[1].trim(), nameSource: 'heading' };
            }
        }
        return { name: path.basename(skillPath), nameSource: 'fallback' };
    }
    extractDescriptionWithSource(content, frontmatter) {
        if (frontmatter.description && typeof frontmatter.description === 'string') {
            return { description: frontmatter.description, descriptionSource: 'frontmatter' };
        }
        if (!content)
            return { description: '', descriptionSource: 'none' };
        const descMatch = content.match(/^description:\s*(.+)$/m);
        if (descMatch && descMatch[1]) {
            return { description: descMatch[1].trim(), descriptionSource: 'inline' };
        }
        const afterHeading = content.replace(/^#[^\n]*\n\s*\n/, '');
        const paragraphMatch = afterHeading.match(/^(.+?)(?:\n\s*\n|\n#|$)/s);
        if (paragraphMatch && paragraphMatch[1]) {
            return { description: paragraphMatch[1].trim().replace(/\n/g, ' '), descriptionSource: 'inferred' };
        }
        return { description: '', descriptionSource: 'none' };
    }
}
exports.SkillParser = SkillParser;
//# sourceMappingURL=skillParser.js.map