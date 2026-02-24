// @file progression.js - Curva livello, scaling stage e ricompense idle/rebirth

export const LEVEL_CAP = 200;
export const OFFLINE_CAP_MINUTES = 720;
export const OFFLINE_EFFICIENCY = 0.65;

export function calcLevelCurve(level) {
    const lvl = Math.max(1, Math.floor(level || 1));
    if (lvl <= 120) {
        return Math.floor(45 + 20 * lvl + 2.1 * lvl * lvl);
    }
    const extra = lvl - 120;
    return Math.floor(45 + 20 * lvl + 2.1 * lvl * lvl + 0.09 * extra * extra * extra);
}

export function calcStageBracket(stage) {
    const s = Math.max(1, Math.floor(stage || 1));
    if (s <= 25) return "novice";
    if (s <= 50) return "veteran";
    if (s <= 75) return "elite";
    if (s <= 100) return "champion";
    if (s <= 150) return "mythic";
    return "legend";
}

const BRACKET_REWARD_MULT = {
    novice: 1,
    veteran: 1.35,
    elite: 1.75,
    champion: 2.35,
    mythic: 3.2,
    legend: 4.3
};

export function calcStageRewardBase(stage) {
    const s = Math.max(1, Math.floor(stage || 1));
    const bracket = calcStageBracket(s);
    const mult = BRACKET_REWARD_MULT[bracket] || 1;
    const xp = Math.round((20 + s * 5 + Math.pow(s, 1.18) * 2.4) * mult);
    const gold = Math.round((16 + s * 4 + Math.pow(s, 1.16) * 2.1) * mult);
    const hpScale = (32 + s * 14) * Math.pow(1.108, Math.max(0, s - 1)) * (0.85 + mult * 0.17);
    const atkScale = (5 + s * 1.7) * Math.pow(1.082, Math.max(0, s - 1)) * (0.88 + mult * 0.15);
    return { xp, gold, hpScale, atkScale, bracket };
}

export function computeIdleRewards(player, deltaMinutes) {
    const p = player || {};
    const minsRaw = Math.max(0, Math.floor(deltaMinutes || 0));
    const mins = Math.min(OFFLINE_CAP_MINUTES, minsRaw);
    if (mins <= 0) {
        return { mins: 0, xpGain: 0, goldGain: 0, soulSigilsGain: 0, petShardsGain: 0, simulatedClears: 0 };
    }

    const stage = Math.max(1, p.currentStage || p.maxStage || 1);
    const reward = calcStageRewardBase(stage);
    const ascGold = 1 + ((p.ascension?.upgrades?.goldPct) || 0);
    const ascXp = 1 + ((p.ascension?.upgrades?.xpPct) || 0);
    const raceXp = p.xpMult || 1;

    // 4.5 clear/min attivi medi -> conversione idle 65%
    const activeClearsPerMinute = 4.5;
    const simulatedClears = Math.max(1, Math.floor(mins * activeClearsPerMinute));
    const idleMult = OFFLINE_EFFICIENCY;

    const xpGain = Math.round(simulatedClears * reward.xp * idleMult * ascXp * raceXp);
    const goldGain = Math.round(simulatedClears * reward.gold * idleMult * ascGold);

    const soulSigilsGain = Math.max(1, Math.floor(mins / 18) + Math.floor(stage / 30));
    const petShardsGain = Math.max(0, Math.floor(mins / 45) + Math.floor(stage / 75));

    return { mins, xpGain, goldGain, soulSigilsGain, petShardsGain, simulatedClears };
}

export function calcRebirthRewards(player) {
    const p = player || {};
    const stage = Math.max(1, p.maxStage || p.currentStage || 1);
    const level = Math.max(1, p.level || 1);
    const soulSigils = 400 + Math.floor(stage * 12) + Math.floor(level * 4);
    const rebirthPoints = Math.max(1, Math.floor(stage / 15));
    return { soulSigils, rebirthPoints };
}
