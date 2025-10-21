"use strict";
// src/scripts/view-opportunities.ts
// View current opportunities found by the bot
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
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.viewOpportunities = void 0;
var fs = __importStar(require("fs"));
var path = __importStar(require("path"));
function viewOpportunities() {
    var logPath = path.join(__dirname, '../../engagement-log.json');
    if (!fs.existsSync(logPath)) {
        console.log('No opportunities logged yet. Run the bot first!');
        process.exit(0);
    }
    var log = JSON.parse(fs.readFileSync(logPath, 'utf8'));
    var opportunities = log.opportunities || [];
    if (opportunities.length === 0) {
        console.log('No opportunities found. The bot will check again soon.');
        process.exit(0);
    }
    console.log("\n\uD83C\uDFAF Found ".concat(opportunities.length, " Opportunities\n"));
    console.log('='.repeat(80));
    opportunities.forEach(function (opp, idx) {
        console.log("\n".concat(idx + 1, ". Relevance Score: ").concat(opp.analysis.relevance));
        console.log("   Type: ".concat(opp.analysis.type || 'general'));
        console.log("   Keywords: ".concat(opp.analysis.keywords.join(', ') || 'none'));
        console.log("   Created: ".concat(new Date(opp.createdAt).toLocaleString()));
        console.log("   Tweet: ".concat(opp.text.substring(0, 200)).concat(opp.text.length > 200 ? '...' : ''));
        console.log("   URL: ".concat(opp.url));
        console.log("   Tweet ID: ".concat(opp.tweetId));
        console.log('-'.repeat(80));
    });
    console.log("\n\uD83D\uDCA1 To engage with a tweet, use: npm run engage");
    console.log('   Then follow the prompts\n');
}
exports.viewOpportunities = viewOpportunities;
if (require.main === module) {
    viewOpportunities();
}
//# sourceMappingURL=view-opportunities.js.map