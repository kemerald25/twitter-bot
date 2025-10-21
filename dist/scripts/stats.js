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
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStats = void 0;
// ==========================================
// src/scripts/stats.ts
// View bot statistics
// ==========================================
var path = __importStar(require("path"));
var fs = __importStar(require("fs"));
function getStats() {
    var _a;
    var logPath = path.join(__dirname, '../../engagement-log.json');
    if (!fs.existsSync(logPath)) {
        console.log('No activity logged yet.');
        return;
    }
    var log = JSON.parse(fs.readFileSync(logPath, 'utf8'));
    var interactions = log.interactions || [];
    var apiUsage = log.apiUsage || {};
    var today = new Date().toDateString();
    var todayInteractions = interactions.filter(function (i) {
        return new Date(i.timestamp).toDateString() === today;
    });
    var replies = interactions.filter(function (i) { return i.type === 'reply'; });
    var valuePosts = interactions.filter(function (i) { return i.type === 'value_post'; });
    console.log('\n📊 TAL3NT Bot Statistics\n');
    console.log('='.repeat(50));
    console.log("Total Interactions: ".concat(interactions.length));
    console.log("  - Replies: ".concat(replies.length));
    console.log("  - Value Posts: ".concat(valuePosts.length));
    console.log("\nToday's Activity: ".concat(todayInteractions.length, " interactions"));
    console.log("\nPending Opportunities: ".concat(((_a = log.opportunities) === null || _a === void 0 ? void 0 : _a.length) || 0));
    console.log('='.repeat(50));
    console.log('\n📈 API Usage (Monthly):');
    console.log("Month: ".concat(apiUsage.month || 'N/A'));
    console.log("Searches Used: ".concat(apiUsage.searchesUsed || 0, "/100"));
    console.log("Searches Remaining: ".concat(apiUsage.searchesRemaining || 100));
    console.log("Last Reset: ".concat(apiUsage.lastReset ? new Date(apiUsage.lastReset).toLocaleString() : 'N/A'));
    if (interactions.length > 0) {
        var lastInteraction = interactions[interactions.length - 1];
        console.log('\n⏱️  Last Activity:');
        console.log("Time: ".concat(new Date(lastInteraction.timestamp).toLocaleString()));
        console.log("Type: ".concat(lastInteraction.type));
    }
    // Calculate efficiency
    var daysInMonth = new Date().getDate();
    var searchesPerDay = daysInMonth > 0 ? (apiUsage.searchesUsed / daysInMonth).toFixed(2) : 0;
    console.log("\n\uD83D\uDCCA Efficiency: ".concat(searchesPerDay, " searches/day average"));
    console.log('\n');
}
exports.getStats = getStats;
if (require.main === module) {
    getStats();
}
//# sourceMappingURL=stats.js.map