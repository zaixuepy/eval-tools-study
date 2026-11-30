#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLetterGrade = exports.SCORING_CATEGORIES = exports.MarkdownReporter = exports.JsonReporter = exports.TerminalReporter = exports.CliError = exports.SkillScoreCli = exports.SkillScorer = exports.SkillParser = void 0;
const cli_1 = require("./cli");
// Export main classes for programmatic use
var skillParser_1 = require("./parsers/skillParser");
Object.defineProperty(exports, "SkillParser", { enumerable: true, get: function () { return skillParser_1.SkillParser; } });
var scorer_1 = require("./scorer");
Object.defineProperty(exports, "SkillScorer", { enumerable: true, get: function () { return scorer_1.SkillScorer; } });
var cli_2 = require("./cli");
Object.defineProperty(exports, "SkillScoreCli", { enumerable: true, get: function () { return cli_2.SkillScoreCli; } });
Object.defineProperty(exports, "CliError", { enumerable: true, get: function () { return cli_2.CliError; } });
var terminalReporter_1 = require("./reporters/terminalReporter");
Object.defineProperty(exports, "TerminalReporter", { enumerable: true, get: function () { return terminalReporter_1.TerminalReporter; } });
var jsonReporter_1 = require("./reporters/jsonReporter");
Object.defineProperty(exports, "JsonReporter", { enumerable: true, get: function () { return jsonReporter_1.JsonReporter; } });
var markdownReporter_1 = require("./reporters/markdownReporter");
Object.defineProperty(exports, "MarkdownReporter", { enumerable: true, get: function () { return markdownReporter_1.MarkdownReporter; } });
var rubric_1 = require("./rubric");
Object.defineProperty(exports, "SCORING_CATEGORIES", { enumerable: true, get: function () { return rubric_1.SCORING_CATEGORIES; } });
Object.defineProperty(exports, "getLetterGrade", { enumerable: true, get: function () { return rubric_1.getLetterGrade; } });
// CLI entry point
async function main() {
    const cli = new cli_1.SkillScoreCli();
    await cli.run();
}
// Execute CLI if this file is run directly
if (require.main === module) {
    main().catch(error => {
        console.error('Unexpected error:', error);
        process.exit(1);
    });
}
//# sourceMappingURL=index.js.map