"use strict";
// src/bot.ts
// TAL3NT Twitter Monitoring & Engagement Bot (TypeScript)
// Optimized for 100 API calls per month
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CONFIG = exports.botState = exports.engageWithTweet = exports.postValueContent = exports.monitorConversations = exports.startBot = void 0;
var twitter_api_v2_1 = require("twitter-api-v2");
var cron = __importStar(require("node-cron"));
var fs = __importStar(require("fs"));
var dotenv = __importStar(require("dotenv"));
dotenv.config();
// Configuration
var CONFIG = {
    // API Usage Management (100 searches per month)
    maxMonthlySearches: 100,
    searchesPerDay: 3, // 100 / 30 days ≈ 3 per day (with buffer)
    // Keywords to monitor (using simpler, broader terms)
    // Free API has very limited search - using single high-volume keywords
    monitorKeywords: [
        // Single broad keywords work better on free tier
        ['web3'],
        ['blockchain'],
        ['solidity'],
        ['crypto'],
        ['defi'],
        ['dao'],
        ['nft'],
        ['ethereum'],
        ['smart contract'],
        ['web3 developer'],
        ['blockchain developer'],
        ['hiring web3'],
        ['web3 job'],
    ],
    // Value content to post
    valueContent: [
        {
            text: "🔍 Finding Web3 talent? Here's what to look for:\n\n✅ On-chain portfolio\n✅ Smart contract experience\n✅ Active in Web3 communities\n✅ Understanding of tokenomics\n\nThe future of hiring is transparent and verifiable. 🚀",
            type: 'tip'
        },
        {
            text: "💡 Did you know? Traditional freelance platforms take up to 20% in fees.\n\nIn Web3, we can do better. Smart contracts enable:\n• Lower fees (5%)\n• Instant payments\n• Transparent escrow\n• Verifiable work history\n\nThe future is decentralized.",
            type: 'education'
        },
        {
            text: "🌐 Why Web3 freelancers need on-chain credentials:\n\n1️⃣ Portable reputation across platforms\n2️⃣ Immutable proof of work\n3️⃣ No platform lock-in\n4️⃣ Own your professional identity\n\nYour work, your NFT, your career. 💪",
            type: 'insight'
        },
        {
            text: "🚀 The Web3 job market is booming!\n\nTop skills in demand:\n• Solidity/Rust development\n• Smart contract auditing\n• Tokenomics design\n• DeFi protocol development\n• Web3 frontend (ethers.js, web3.js)\n\nAre you building the future?",
            type: 'market'
        },
        {
            text: "💼 Web3 hiring tip: Look for developers who contribute to open source.\n\nGitHub activity shows:\n✨ Code quality\n✨ Collaboration skills\n✨ Passion for the space\n✨ Real-world experience\n\nPublic contributions = verifiable skills.",
            type: 'tip'
        },
        {
            text: "🔐 Smart contract escrow > traditional payment:\n\n• Funds locked until delivery\n• No payment disputes\n• Transparent terms\n• Automated release\n• Both parties protected\n\nThis is how Web3 fixes freelancing.",
            type: 'education'
        },
    ],
    // Response templates
    responseTemplates: {
        lookingForWork: [
            "Have you checked out decentralized job platforms? They offer lower fees and verifiable credentials. Happy to share more if you're interested!",
            "Web3 job marketplaces are changing the game for freelancers. On-chain credentials + smart contract escrow = better experience. Want to know more?",
        ],
        hiringTalent: [
            "Finding Web3 talent can be tough! Have you considered platforms that offer verifiable on-chain work history? Makes vetting much easier.",
            "The key to hiring in Web3 is verifiable credentials. Some new platforms are using NFTs as proof-of-work. Game changer for due diligence!",
        ],
        platformComplaints: [
            "Yeah, those fees are brutal. Web3 solutions are bringing them down to ~5% through smart contracts. The tech enables better economics.",
            "Payment disputes are the worst. Smart contract escrow solves this - funds locked until work approved. Some new platforms are doing this.",
        ],
    },
    maxDailyEngagements: 50,
    logFile: 'engagement-log.json',
};
exports.CONFIG = CONFIG;
// Twitter Client
var client = new twitter_api_v2_1.TwitterApi({
    appKey: process.env.TWITTER_API_KEY,
    appSecret: process.env.TWITTER_API_SECRET,
    accessToken: process.env.TWITTER_ACCESS_TOKEN,
    accessSecret: process.env.TWITTER_ACCESS_SECRET,
});
var rwClient = client.readWrite;
// State Management
var BotState = /** @class */ (function () {
    function BotState() {
        this.dailyEngagements = 0;
        this.log = this.loadLog();
        this.lastResetDate = new Date().toDateString();
        this.checkAndResetMonthlyUsage();
    }
    BotState.prototype.loadLog = function () {
        try {
            if (fs.existsSync(CONFIG.logFile)) {
                var data = fs.readFileSync(CONFIG.logFile, 'utf8');
                return JSON.parse(data);
            }
        }
        catch (error) {
            console.error('Error loading log:', error);
        }
        return {
            interactions: [],
            opportunities: [],
            apiUsage: {
                month: new Date().toISOString().slice(0, 7), // YYYY-MM
                searchesUsed: 0,
                searchesRemaining: CONFIG.maxMonthlySearches,
                lastReset: new Date().toISOString(),
            },
        };
    };
    BotState.prototype.saveLog = function () {
        try {
            fs.writeFileSync(CONFIG.logFile, JSON.stringify(this.log, null, 2));
        }
        catch (error) {
            console.error('Error saving log:', error);
        }
    };
    BotState.prototype.checkAndResetMonthlyUsage = function () {
        var currentMonth = new Date().toISOString().slice(0, 7);
        if (this.log.apiUsage.month !== currentMonth) {
            console.log('🔄 New month detected. Resetting API usage counter.');
            this.log.apiUsage = {
                month: currentMonth,
                searchesUsed: 0,
                searchesRemaining: CONFIG.maxMonthlySearches,
                lastReset: new Date().toISOString(),
            };
            this.saveLog();
        }
    };
    BotState.prototype.resetDailyCounter = function () {
        var today = new Date().toDateString();
        if (today !== this.lastResetDate) {
            this.dailyEngagements = 0;
            this.lastResetDate = today;
            console.log('✅ Daily engagement counter reset');
        }
    };
    BotState.prototype.canMakeSearch = function () {
        this.checkAndResetMonthlyUsage();
        var daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
        var dayOfMonth = new Date().getDate();
        var searchesAllowedToday = Math.floor((CONFIG.maxMonthlySearches * dayOfMonth) / daysInMonth);
        var canSearch = this.log.apiUsage.searchesUsed < searchesAllowedToday;
        if (!canSearch) {
            console.log("\u26A0\uFE0F  API limit reached for today. Used: ".concat(this.log.apiUsage.searchesUsed, "/").concat(searchesAllowedToday, " allowed today."));
        }
        return canSearch;
    };
    BotState.prototype.incrementSearchCount = function () {
        this.log.apiUsage.searchesUsed++;
        this.log.apiUsage.searchesRemaining = CONFIG.maxMonthlySearches - this.log.apiUsage.searchesUsed;
        this.saveLog();
    };
    BotState.prototype.canEngage = function () {
        return this.dailyEngagements < CONFIG.maxDailyEngagements;
    };
    BotState.prototype.incrementEngagement = function () {
        this.dailyEngagements++;
    };
    BotState.prototype.addInteraction = function (interaction) {
        this.log.interactions.push(interaction);
        this.saveLog();
    };
    BotState.prototype.addOpportunities = function (opportunities) {
        this.log.opportunities = opportunities;
        this.saveLog();
    };
    BotState.prototype.getOpportunities = function () {
        return this.log.opportunities;
    };
    BotState.prototype.hasEngagedWith = function (tweetId) {
        return this.log.interactions.some(function (i) { return i.tweetId === tweetId; });
    };
    BotState.prototype.getApiUsageStats = function () {
        return __assign(__assign({}, this.log.apiUsage), { dailyEngagements: this.dailyEngagements, maxDailyEngagements: CONFIG.maxDailyEngagements });
    };
    return BotState;
}());
var botState = new BotState();
exports.botState = botState;
// Helper Functions
function sleep(ms) {
    return new Promise(function (resolve) { return setTimeout(resolve, ms); });
}
function analyzeTweetContext(tweet) {
    var text = tweet.text.toLowerCase();
    var score = {
        relevance: 0,
        type: null,
        keywords: []
    };
    // Job seeking signals
    var jobSeekingKeywords = ['looking for', 'seeking', 'available for', 'open to', 'hiring me', 'freelance'];
    if (jobSeekingKeywords.some(function (kw) { return text.includes(kw); })) {
        score.type = 'lookingForWork';
        score.relevance += 3;
    }
    // Hiring signals
    var hiringKeywords = ['hiring', 'looking for developer', 'need developer', 'seeking talent', 'recruiting'];
    if (hiringKeywords.some(function (kw) { return text.includes(kw); })) {
        score.type = 'hiringTalent';
        score.relevance += 4;
    }
    // Platform complaints
    var complaintKeywords = ['upwork fees', 'fiverr fees', 'platform fees', 'payment dispute', 'escrow issue'];
    if (complaintKeywords.some(function (kw) { return text.includes(kw); })) {
        score.type = 'platformComplaints';
        score.relevance += 5;
    }
    // Web3 relevance boost
    var web3Keywords = ['web3', 'blockchain', 'crypto', 'dao', 'defi', 'nft', 'solidity', 'smart contract'];
    web3Keywords.forEach(function (kw) {
        if (text.includes(kw)) {
            score.relevance += 2;
            score.keywords.push(kw);
        }
    });
    return score;
}
// Core Functions
function searchRelevantTweets(keywords) {
    return __awaiter(this, void 0, void 0, function () {
        var twoDaysAgo, startTime, query, tweets, opportunities, _i, _a, tweet, analysis, error_1;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    if (!botState.canMakeSearch()) {
                        return [2 /*return*/, []];
                    }
                    _b.label = 1;
                case 1:
                    _b.trys.push([1, 3, , 4]);
                    twoDaysAgo = new Date();
                    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
                    startTime = twoDaysAgo.toISOString();
                    query = "(".concat(keywords.join(' OR '), ") -is:retweet -is:reply lang:en");
                    console.log("\uD83D\uDD0D Searching: ".concat(keywords.join(', '), " (last 2 days)"));
                    return [4 /*yield*/, rwClient.v2.search(query, {
                            max_results: 10,
                            'tweet.fields': ['created_at', 'author_id', 'public_metrics'],
                            start_time: startTime,
                        })];
                case 2:
                    tweets = _b.sent();
                    botState.incrementSearchCount();
                    opportunities = [];
                    for (_i = 0, _a = tweets.data.data || []; _i < _a.length; _i++) {
                        tweet = _a[_i];
                        if (botState.hasEngagedWith(tweet.id)) {
                            continue;
                        }
                        analysis = analyzeTweetContext(tweet);
                        if (analysis.relevance >= 3) {
                            opportunities.push({
                                tweetId: tweet.id,
                                text: tweet.text,
                                authorId: tweet.author_id,
                                createdAt: tweet.created_at,
                                keyword: keywords.join(', '),
                                analysis: analysis,
                                url: "https://twitter.com/i/web/status/".concat(tweet.id)
                            });
                        }
                    }
                    return [2 /*return*/, opportunities];
                case 3:
                    error_1 = _b.sent();
                    console.error('Error searching tweets:', error_1.message);
                    return [2 /*return*/, []];
                case 4: return [2 /*return*/];
            }
        });
    });
}
function monitorConversations() {
    return __awaiter(this, void 0, void 0, function () {
        var apiStats, allOpportunities, dayOfMonth, keywordGroupsToSearch, _i, keywordGroupsToSearch_1, keywordGroup, opportunities, finalStats;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log('\n🔍 Starting monitoring cycle...');
                    botState.resetDailyCounter();
                    apiStats = botState.getApiUsageStats();
                    console.log("\uD83D\uDCCA API Usage: ".concat(apiStats.searchesUsed, "/").concat(CONFIG.maxMonthlySearches, " this month"));
                    console.log("\uD83D\uDCC5 Daily Engagements: ".concat(apiStats.dailyEngagements, "/").concat(apiStats.maxDailyEngagements));
                    if (!botState.canMakeSearch()) {
                        console.log('⚠️  Reached search limit for today. Will try again tomorrow.');
                        return [2 /*return*/];
                    }
                    allOpportunities = [];
                    dayOfMonth = new Date().getDate();
                    keywordGroupsToSearch = CONFIG.monitorKeywords
                        .slice(0, CONFIG.searchesPerDay)
                        .map(function (_, idx) {
                        var rotationIndex = (dayOfMonth + idx) % CONFIG.monitorKeywords.length;
                        return CONFIG.monitorKeywords[rotationIndex];
                    });
                    _i = 0, keywordGroupsToSearch_1 = keywordGroupsToSearch;
                    _a.label = 1;
                case 1:
                    if (!(_i < keywordGroupsToSearch_1.length)) return [3 /*break*/, 5];
                    keywordGroup = keywordGroupsToSearch_1[_i];
                    if (!botState.canMakeSearch()) {
                        return [3 /*break*/, 5];
                    }
                    return [4 /*yield*/, searchRelevantTweets(keywordGroup)];
                case 2:
                    opportunities = _a.sent();
                    allOpportunities.push.apply(allOpportunities, opportunities);
                    // Rate limit protection
                    return [4 /*yield*/, sleep(3000)];
                case 3:
                    // Rate limit protection
                    _a.sent();
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 1];
                case 5:
                    // Sort by relevance
                    allOpportunities.sort(function (a, b) { return b.analysis.relevance - a.analysis.relevance; });
                    console.log("\n\uD83D\uDCCA Found ".concat(allOpportunities.length, " opportunities"));
                    if (allOpportunities.length > 0) {
                        console.log('\n🎯 Top Opportunities:');
                        allOpportunities.slice(0, 10).forEach(function (opp, idx) {
                            console.log("\n".concat(idx + 1, ". [Score: ").concat(opp.analysis.relevance, "] ").concat(opp.analysis.type || 'general'));
                            console.log("   Tweet: ".concat(opp.text.substring(0, 100), "..."));
                            console.log("   URL: ".concat(opp.url));
                        });
                        botState.addOpportunities(allOpportunities.slice(0, 20));
                    }
                    finalStats = botState.getApiUsageStats();
                    console.log("\n\u2705 Monitoring complete. API: ".concat(finalStats.searchesUsed, "/").concat(CONFIG.maxMonthlySearches, " | Engagements: ").concat(finalStats.dailyEngagements, "/").concat(finalStats.maxDailyEngagements));
                    return [2 /*return*/];
            }
        });
    });
}
exports.monitorConversations = monitorConversations;
function postValueContent() {
    return __awaiter(this, void 0, void 0, function () {
        var content, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    botState.resetDailyCounter();
                    content = CONFIG.valueContent[Math.floor(Math.random() * CONFIG.valueContent.length)];
                    return [4 /*yield*/, rwClient.v2.tweet(content.text)];
                case 1:
                    _a.sent();
                    console.log("\u2705 Posted value content: ".concat(content.type));
                    botState.addInteraction({
                        type: 'value_post',
                        content: content.text,
                        timestamp: new Date().toISOString(),
                    });
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _a.sent();
                    console.error('Error posting content:', error_2.message);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    });
}
exports.postValueContent = postValueContent;
function engageWithTweet(tweetId, responseText) {
    return __awaiter(this, void 0, void 0, function () {
        var error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    if (!botState.canEngage()) {
                        console.log('⚠️  Daily engagement limit reached');
                        return [2 /*return*/, false];
                    }
                    return [4 /*yield*/, rwClient.v2.reply(responseText, tweetId)];
                case 1:
                    _a.sent();
                    botState.incrementEngagement();
                    botState.addInteraction({
                        type: 'reply',
                        tweetId: tweetId,
                        content: responseText,
                        timestamp: new Date().toISOString(),
                    });
                    console.log("\u2705 Replied to tweet ".concat(tweetId));
                    return [2 /*return*/, true];
                case 2:
                    error_3 = _a.sent();
                    console.error('Error engaging with tweet:', error_3.message);
                    return [2 /*return*/, false];
                case 3: return [2 /*return*/];
            }
        });
    });
}
exports.engageWithTweet = engageWithTweet;
// Scheduling
function startBot() {
    console.log('🚀 TAL3NT Twitter Bot Started!');
    console.log("\uD83D\uDCCA API Budget: ".concat(CONFIG.maxMonthlySearches, " searches/month (~").concat(CONFIG.searchesPerDay, "/day)"));
    console.log("\uD83D\uDCDD Posting value content 3x daily");
    console.log("\uD83D\uDCCA Max daily engagements: ".concat(CONFIG.maxDailyEngagements, "\n"));
    // Monitor conversations 3 times a day (spread throughout day)
    cron.schedule('0 9 * * *', monitorConversations); // 9 AM
    cron.schedule('0 15 * * *', monitorConversations); // 3 PM
    cron.schedule('0 21 * * *', monitorConversations); // 9 PM
    // Post value content 3 times a day
    cron.schedule('0 10 * * *', postValueContent); // 10 AM
    cron.schedule('0 14 * * *', postValueContent); // 2 PM
    cron.schedule('0 19 * * *', postValueContent); // 7 PM
    // Run initial monitoring
    monitorConversations();
}
exports.startBot = startBot;
// Start bot if run directly
if (require.main === module) {
    startBot();
}
//# sourceMappingURL=index.js.map