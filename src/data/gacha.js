// @file gacha.js - Sistema summon pet con pity, banner e conversione duplicati
import { ALL_PETS, RARITY, isPetUnlocked } from "./pets.js";

export const SUMMON_COST_SINGLE = 100;
export const SUMMON_COST_TEN = 900;
export const PITY_EPIC = 30;
export const PITY_LEGENDARY = 80;

export const RARITY_WEIGHTS = {
    [RARITY.COMMON]: 65,
    [RARITY.RARE]: 25,
    [RARITY.EPIC]: 8,
    [RARITY.LEGENDARY]: 2
};

const RARITY_SHARDS = {
    [RARITY.COMMON]: 10,
    [RARITY.RARE]: 25,
    [RARITY.EPIC]: 80,
    [RARITY.LEGENDARY]: 250
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function weekIndex(timestamp = Date.now()) {
    return Math.floor(timestamp / WEEK_MS);
}

export function getWeeklyFeaturedPool() {
    const featuredSets = [
        ["karn", "balu", "fischio", "nyx", "moss", "sibilo", "pelia", "boll", "eko"],
        ["zig", "dorso_reale", "rasoio", "cometa", "liana", "vetro_nero", "aureo", "ampolla", "coro"],
        ["rex_rovina", "tarta_arci", "gatto_sangue", "astro_falco", "custode_radure", "serpente_campanile", "ampolla_destino"]
    ];
    return featuredSets[weekIndex() % featuredSets.length];
}

export function ensureGachaState(player) {
    if (!player.gacha) {
        player.gacha = {
            soulSigils: 0,
            pityEpic: 0,
            pityLegendary: 0,
            bannerState: {
                id: "standard",
                week: weekIndex(),
                pulls: 0,
                featured: getWeeklyFeaturedPool()
            }
        };
    }
    if (!player.gacha.bannerState) {
        player.gacha.bannerState = {
            id: "standard",
            week: weekIndex(),
            pulls: 0,
            featured: getWeeklyFeaturedPool()
        };
    }
    if (!Array.isArray(player.gacha.bannerState.featured)) {
        player.gacha.bannerState.featured = getWeeklyFeaturedPool();
    }
    const wk = weekIndex();
    if (player.gacha.bannerState.week !== wk) {
        player.gacha.bannerState.week = wk;
        player.gacha.bannerState.featured = getWeeklyFeaturedPool();
    }
    player.gacha.pityEpic = Math.max(0, Math.floor(player.gacha.pityEpic || 0));
    player.gacha.pityLegendary = Math.max(0, Math.floor(player.gacha.pityLegendary || 0));
    player.gacha.soulSigils = Math.max(0, Math.floor(player.gacha.soulSigils || 0));
    return player.gacha;
}

function getRarityTier(rarity) {
    if (rarity === RARITY.LEGENDARY) return 4;
    if (rarity === RARITY.EPIC) return 3;
    if (rarity === RARITY.RARE) return 2;
    return 1;
}

function isAtLeastRarity(rarity, minRarity) {
    return getRarityTier(rarity) >= getRarityTier(minRarity);
}

function chooseByRarity(pool, minRarity = null, featuredIds = []) {
    const filtered = minRarity
        ? pool.filter((p) => isAtLeastRarity(p.rarity, minRarity))
        : pool.slice();

    if (!filtered.length) return null;

    const weighted = [];
    filtered.forEach((pet) => {
        const base = RARITY_WEIGHTS[pet.rarity] || 1;
        const featuredBoost = featuredIds.includes(pet.id) ? 1.4 : 1;
        weighted.push({ pet, weight: base * featuredBoost });
    });

    const total = weighted.reduce((sum, e) => sum + e.weight, 0);
    let roll = Math.random() * total;
    for (const entry of weighted) {
        roll -= entry.weight;
        if (roll <= 0) return entry.pet;
    }
    return weighted[weighted.length - 1].pet;
}

function getAvailablePool(player) {
    const p = player || {};
    let pool = ALL_PETS.filter((pet) => isPetUnlocked(pet, p));
    if (!pool.length) {
        pool = ALL_PETS.filter((pet) => pet.rarity === RARITY.COMMON || pet.rarity === RARITY.RARE);
    }
    return pool;
}

export function rollPetSummon(count, bannerState, playerState) {
    const player = playerState;
    if(!player.pets)player.pets={owned:player.ownedPets||[],equipped:player.equippedPets||[],ranks:{},shards:0};
    if(!Array.isArray(player.pets.owned))player.pets.owned=[];
    if(!Array.isArray(player.pets.equipped))player.pets.equipped=[];
    if(!player.pets.ranks)player.pets.ranks={};
    player.ownedPets=player.pets.owned;
    player.equippedPets=player.pets.equipped;
    const gacha = ensureGachaState(player);
    const pulls = count === 10 ? 10 : 1;
    const cost = pulls === 10 ? SUMMON_COST_TEN : SUMMON_COST_SINGLE;
    if (gacha.soulSigils < cost) {
        return { ok: false, error: "Soul Sigils insufficienti", cost };
    }

    gacha.soulSigils -= cost;
    const results = [];
    const pool = getAvailablePool(player);
    const featured = bannerState?.featured || gacha.bannerState.featured || [];

    for (let i = 0; i < pulls; i++) {
        gacha.pityEpic += 1;
        gacha.pityLegendary += 1;

        let forcedRarity = null;
        if (gacha.pityLegendary >= PITY_LEGENDARY) {
            forcedRarity = RARITY.LEGENDARY;
        } else if (gacha.pityEpic >= PITY_EPIC) {
            forcedRarity = RARITY.EPIC;
        }

        const rolledPet = chooseByRarity(pool, forcedRarity, featured);
        if (!rolledPet) continue;

        if (rolledPet.rarity === RARITY.LEGENDARY) {
            gacha.pityLegendary = 0;
            gacha.pityEpic = 0;
        } else if (rolledPet.rarity === RARITY.EPIC) {
            gacha.pityEpic = 0;
        }

        const owned = player.pets.owned.includes(rolledPet.id);
        if (!owned) {
            player.pets.owned.push(rolledPet.id);
        } else {
            const gain = RARITY_SHARDS[rolledPet.rarity] || 10;
            player.pets.shards += gain;
        }

        results.push({
            petId: rolledPet.id,
            petName: rolledPet.name,
            rarity: rolledPet.rarity,
            duplicate: owned,
            shardGain: owned ? (RARITY_SHARDS[rolledPet.rarity] || 10) : 0
        });
    }

    gacha.bannerState.pulls = Math.max(0, Math.floor(gacha.bannerState.pulls || 0) + pulls);

    return {
        ok: true,
        pulls,
        cost,
        results,
        pityEpic: gacha.pityEpic,
        pityLegendary: gacha.pityLegendary,
        soulSigils: gacha.soulSigils,
        petShards: player.pets.shards
    };
}

export function getPetRank(player, petId) {
    return Math.max(1, player?.pets?.ranks?.[petId] || 1);
}

export function getPetRankMultiplier(rank) {
    return 1 + (Math.max(1, rank) - 1) * 0.18;
}

export function getUpgradeCost(rank) {
    return 40 + rank * 35;
}

export function upgradePetRank(player, petId) {
    if (!player?.pets?.ranks) player.pets.ranks = {};
    if (!player?.pets?.owned?.includes(petId)) {
        return { ok: false, error: "Pet non posseduto" };
    }
    const currentRank = getPetRank(player, petId);
    if (currentRank >= 5) {
        return { ok: false, error: "Rank massimo raggiunto" };
    }
    const cost = getUpgradeCost(currentRank);
    if ((player.pets.shards || 0) < cost) {
        return { ok: false, error: "Pet Shards insufficienti", cost };
    }

    player.pets.shards -= cost;
    player.pets.ranks[petId] = currentRank + 1;
    return { ok: true, petId, rank: currentRank + 1, cost, shardsLeft: player.pets.shards };
}
