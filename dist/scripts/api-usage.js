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
exports.showApiUsage = void 0;
// ==========================================
// src/scripts/api-usage.ts
// Monitor API usage throughout the month
// ==========================================
var path = __importStar(require("path"));
var fs = __importStar(require("fs"));
function showApiUsage() {
    var logPath = path.join(__dirname, '../../engagement-log.json');
    if (!fs.existsSync(logPath)) {
        console.log('No data yet. Run the bot first!');
        return;
    }
    var log = JSON.parse(fs.readFileSync(logPath, 'utf8'));
    var apiUsage = log.apiUsage || {};
    var currentDate = new Date();
    var daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    var dayOfMonth = currentDate.getDate();
    var daysRemaining = daysInMonth - dayOfMonth;
    var searchesUsed = apiUsage.searchesUsed || 0;
    var searchesRemaining = 100 - searchesUsed;
    var optimalSearchesPerDay = daysRemaining > 0 ? (searchesRemaining / daysRemaining).toFixed(2) : 0;
    console.log('\n📊 API Usage Dashboard\n');
    console.log('='.repeat(50));
    console.log("Month: ".concat(apiUsage.month || 'N/A'));
    console.log("Day: ".concat(dayOfMonth, "/").concat(daysInMonth));
    console.log("Days Remaining: ".concat(daysRemaining));
    console.log('='.repeat(50));
    console.log("\n\uD83D\uDD0D Searches:");
    console.log("Used: ".concat(searchesUsed, "/100 (").concat(((searchesUsed / 100) * 100).toFixed(1), "%)"));
    console.log("Remaining: ".concat(searchesRemaining));
    console.log("\n\uD83D\uDCC8 Pace:");
    console.log("Average: ".concat((searchesUsed / dayOfMonth).toFixed(2), " searches/day"));
    console.log("Optimal for rest of month: ".concat(optimalSearchesPerDay, " searches/day"));
    // Progress bar
    var progress = Math.floor((searchesUsed / 100) * 50);
    var progressBar = '█'.repeat(progress) + '░'.repeat(50 - progress);
    console.log("\n[".concat(progressBar, "] ").concat(searchesUsed, "/100"));
    // Status
    var expectedUsage = Math.floor((100 * dayOfMonth) / daysInMonth);
    if (searchesUsed < expectedUsage - 5) {
        console.log('\n✅ Status: Under budget (good!)');
    }
    else if (searchesUsed > expectedUsage + 5) {
        console.log('\n⚠️  Status: Over budget (slow down!)');
    }
    else {
        console.log('\n✅ Status: On track');
    }
    console.log('\n');
}
exports.showApiUsage = showApiUsage;
if (require.main === module) {
    showApiUsage();
}
//# sourceMappingURL=api-usage.js.map