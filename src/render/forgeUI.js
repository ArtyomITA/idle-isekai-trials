// @file forgeUI.js - UI della Forgia con categorie, sottocategorie e griglia item
// Sistema ispirato a idle games moderni con tab, tier colorati e icone con stato

import { COLORS, FONT_STYLES, addFantasyText, drawFantasyPanel } from './fantasyUI.js';
import { hasTexture, getItemTextureKey, ITEM_ICONS } from './assetLoader.js';

// Cache delle texture caricate dinamicamente
const loadedTextures = new Set();

/**
 * Carica una texture item on-demand se non già caricata
 * @param {Phaser.Scene} scene
 * @param {string} itemId - es: "sword_1"
 * @returns {Promise<string|null>} - texture key se caricata, null altrimenti
 */
async function loadItemTexture(scene, itemId) {
    const textureKey = `item-${itemId}`;
    
    // Già caricata?
    if (scene.textures.exists(textureKey)) {
        return textureKey;
    }
    
    // Già tentato il caricamento?
    if (loadedTextures.has(textureKey)) {
        return null;
    }
    
    // Path della texture
    const path = ITEM_ICONS[itemId];
    if (!path) {
        loadedTextures.add(textureKey);
        return null;
    }
    
    // Carica dinamicamente
    return new Promise((resolve) => {
        loadedTextures.add(textureKey);
        
        scene.load.image(textureKey, path);
        scene.load.once('complete', () => {
            if (scene.textures.exists(textureKey)) {
                resolve(textureKey);
            } else {
                resolve(null);
            }
        });
        scene.load.once('loaderror', () => {
            resolve(null);
        });
        scene.load.start();
    });
}

// ============================================================================
// CONFIGURAZIONE CATEGORIE
// ============================================================================

export const FORGE_CATEGORIES = {
    supplies: {
        id: 'supplies',
        name: 'Scorte',
        icon: '🧪',
        subcategories: ['consumable']
    },
    weapons: {
        id: 'weapons',
        name: 'Armi',
        icon: '⚔️',
        subcategories: ['sword', 'staff', 'bow']
    },
    armor: {
        id: 'armor',
        name: 'Armatura',
        icon: '🛡️',
        subcategories: ['helmet', 'bracers', 'boots']
    },
    accessories: {
        id: 'accessories',
        name: 'Accessori',
        icon: '💍',
        subcategories: ['ring', 'charm']
    }
};

export const SUBCATEGORY_LABELS = {
    consumable: { name: 'Pozioni', icon: '🧪' },
    sword: { name: 'Spade', icon: '🗡️' },
    staff: { name: 'Bastoni', icon: '🪄' },
    bow: { name: 'Archi', icon: '🏹' },
    helmet: { name: 'Elmi', icon: '⛑️' },
    bracers: { name: 'Bracciali', icon: '🥊' },
    boots: { name: 'Stivali', icon: '👢' },
    ring: { name: 'Anelli', icon: '💍' },
    charm: { name: 'Talismani', icon: '🧿' }
};

// Colori tier come nell'immagine (da comune a leggendario)
export const TIER_COLORS = {
    1: { bg: 0x4a5568, border: 0x718096, label: 'Comune', hex: '#718096' },
    2: { bg: 0x2d5a27, border: 0x48bb78, label: 'Non Comune', hex: '#48bb78' },
    3: { bg: 0x2b6cb0, border: 0x4299e1, label: 'Raro', hex: '#4299e1' },
    4: { bg: 0x6b21a8, border: 0xa855f7, label: 'Epico', hex: '#a855f7' },
    5: { bg: 0xb45309, border: 0xf59e0b, label: 'Leggendario', hex: '#f59e0b' },
    6: { bg: 0x991b1b, border: 0xef4444, label: 'Mitico', hex: '#ef4444' },
    7: { bg: 0x831843, border: 0xec4899, label: 'Divino', hex: '#ec4899' },
    8: { bg: 0x1e3a5f, border: 0x06b6d4, label: 'Celeste', hex: '#06b6d4' },
    9: { bg: 0x713f12, border: 0xfbbf24, label: 'Immortale', hex: '#fbbf24' },
    10: { bg: 0x7c2d12, border: 0xff6b35, label: 'Trascendente', hex: '#ff6b35' },
    11: { bg: 0x3f2a68, border: 0xa78bfa, label: 'Aether I', hex: '#a78bfa' },
    12: { bg: 0x153d3d, border: 0x2dd4bf, label: 'Aether II', hex: '#2dd4bf' },
    13: { bg: 0x5b3a10, border: 0xf59e0b, label: 'Aether III', hex: '#f59e0b' },
    14: { bg: 0x4c1d95, border: 0xc084fc, label: 'Aether IV', hex: '#c084fc' },
    15: { bg: 0x701a75, border: 0xe879f9, label: 'Aether V', hex: '#e879f9' }
};

// ============================================================================
// COMPONENTI UI FORGIA
// ============================================================================

/**
 * Disegna i tab delle categorie principali
 */
export function drawCategoryTabs(scene, x, y, categories, activeCategory, onSelect) {
    const container = scene.add.container(x, y);
    const tabWidth = 100;
    const tabHeight = 36;
    const gap = 5;
    
    let offsetX = 0;
    Object.values(categories).forEach(cat => {
        const isActive = cat.id === activeCategory;
        const tabG = scene.add.graphics();
        
        // Background tab
        tabG.fillStyle(isActive ? COLORS.panelLight : COLORS.panelDark, isActive ? 0.95 : 0.7);
        tabG.fillRoundedRect(offsetX, 0, tabWidth, tabHeight, { tl: 6, tr: 6, bl: 0, br: 0 });
        
        // Bordo
        tabG.lineStyle(2, isActive ? COLORS.gold : COLORS.borderBrown, isActive ? 1 : 0.5);
        tabG.strokeRoundedRect(offsetX, 0, tabWidth, tabHeight, { tl: 6, tr: 6, bl: 0, br: 0 });
        
        // Linea attiva sotto
        if (isActive) {
            tabG.lineStyle(3, COLORS.gold, 1);
            tabG.lineBetween(offsetX + 5, tabHeight - 1, offsetX + tabWidth - 5, tabHeight - 1);
        }
        
        container.add(tabG);
        
        // Testo tab
        const label = scene.add.text(offsetX + tabWidth/2, tabHeight/2, 
            `${cat.icon} ${cat.name}`, {
            fontFamily: 'Cinzel, serif',
            fontSize: '12px',
            color: isActive ? COLORS.goldHex : '#8a7d6a'
        }).setOrigin(0.5);
        container.add(label);
        
        // Hitarea
        const hit = scene.add.rectangle(offsetX + tabWidth/2, tabHeight/2, tabWidth, tabHeight, 0x000000, 0)
            .setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => onSelect(cat.id));
        hit.on('pointerover', () => {
            if (!isActive) {
                tabG.clear();
                tabG.fillStyle(COLORS.panelMedium, 0.85);
                tabG.fillRoundedRect(offsetX, 0, tabWidth, tabHeight, { tl: 6, tr: 6, bl: 0, br: 0 });
                tabG.lineStyle(2, COLORS.borderGold, 0.7);
                tabG.strokeRoundedRect(offsetX, 0, tabWidth, tabHeight, { tl: 6, tr: 6, bl: 0, br: 0 });
            }
        });
        hit.on('pointerout', () => {
            if (!isActive) {
                tabG.clear();
                tabG.fillStyle(COLORS.panelDark, 0.7);
                tabG.fillRoundedRect(offsetX, 0, tabWidth, tabHeight, { tl: 6, tr: 6, bl: 0, br: 0 });
                tabG.lineStyle(2, COLORS.borderBrown, 0.5);
                tabG.strokeRoundedRect(offsetX, 0, tabWidth, tabHeight, { tl: 6, tr: 6, bl: 0, br: 0 });
            }
        });
        container.add(hit);
        
        offsetX += tabWidth + gap;
    });
    
    return container;
}

/**
 * Disegna le sottocategorie (Sword, Staff, Bow, etc.)
 */
export function drawSubcategoryBar(scene, x, y, subcategories, activeSubcat, onSelect) {
    const container = scene.add.container(x, y);
    const btnWidth = 70;
    const btnHeight = 28;
    const gap = 4;
    
    let offsetX = 0;
    subcategories.forEach(subId => {
        const sub = SUBCATEGORY_LABELS[subId];
        if (!sub) return;
        
        const isActive = subId === activeSubcat;
        const btnG = scene.add.graphics();
        
        // Background
        btnG.fillStyle(isActive ? COLORS.panelLight : COLORS.panelDark, isActive ? 0.9 : 0.6);
        btnG.fillRoundedRect(offsetX, 0, btnWidth, btnHeight, 4);
        
        // Bordo
        if (isActive) {
            btnG.lineStyle(2, COLORS.heroGreen, 0.9);
            btnG.strokeRoundedRect(offsetX, 0, btnWidth, btnHeight, 4);
        }
        
        container.add(btnG);
        
        // Label
        const label = scene.add.text(offsetX + btnWidth/2, btnHeight/2, sub.name, {
            fontFamily: 'Crimson Text, serif',
            fontSize: '11px',
            color: isActive ? COLORS.textLightHex : '#6b7280'
        }).setOrigin(0.5);
        container.add(label);
        
        // Hitarea
        const hit = scene.add.rectangle(offsetX + btnWidth/2, btnHeight/2, btnWidth, btnHeight, 0x000000, 0)
            .setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => onSelect(subId));
        container.add(hit);
        
        offsetX += btnWidth + gap;
    });
    
    return container;
}

/**
 * Disegna una singola cella item nella griglia
 * @param {object} options - { item, isOwned, isUnlocked, onClick }
 */
export function drawItemCell(scene, x, y, size, options = {}) {
    const {
        item = null,
        isOwned = false,
        isUnlocked = true,
        quantity = 0,
        onClick = null
    } = options;
    
    const container = scene.add.container(x, y);
    const g = scene.add.graphics();
    const halfSize = size / 2;
    
    // Tier e colori
    const tier = item?.tier || 1;
    const tierInfo = TIER_COLORS[tier] || TIER_COLORS[1];
    
    // Background cella con colore tier
    g.fillStyle(tierInfo.bg, isUnlocked ? (isOwned ? 0.95 : 0.5) : 0.3);
    g.fillRoundedRect(-halfSize, -halfSize, size, size, 6);
    
    // Bordo tier
    g.lineStyle(2, tierInfo.border, isUnlocked ? (isOwned ? 1 : 0.6) : 0.3);
    g.strokeRoundedRect(-halfSize, -halfSize, size, size, 6);
    
    container.add(g);
    
    if (!isUnlocked) {
        // Item bloccato: punto interrogativo
        const lockIcon = scene.add.text(0, -5, '?', {
            fontFamily: 'Cinzel, serif',
            fontSize: '28px',
            color: '#4a5568',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        container.add(lockIcon);
        
        // Lucchetto piccolo
        const lock = scene.add.text(0, halfSize - 12, '🔒', {
            fontSize: '12px'
        }).setOrigin(0.5);
        container.add(lock);
    } else if (item) {
        // Placeholder iniziale (lettera)
        const fallback = scene.add.text(0, -8, item.name?.charAt(0) || '?', {
            fontFamily: 'Cinzel, serif',
            fontSize: '24px',
            color: isOwned ? tierInfo.hex : '#6b7280'
        }).setOrigin(0.5);
        if (!isOwned) fallback.setAlpha(0.5);
        container.add(fallback);
        
        // Tenta di caricare la texture on-demand
        loadItemTexture(scene, item.id).then(textureKey => {
            if (textureKey && container.scene) {
                // Rimuovi fallback
                fallback.destroy();
                
                // Aggiungi icona
                const icon = scene.add.image(0, -5, textureKey)
                    .setDisplaySize(size - 16, size - 16);
                if (!isOwned) icon.setAlpha(0.5);
                container.addAt(icon, 1); // Dopo il background
            }
        });
        
        // Label tier in basso
        const tierLabel = scene.add.text(0, halfSize - 10, `T${tier}`, {
            fontFamily: 'Cinzel, serif',
            fontSize: '10px',
            color: tierInfo.hex,
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        container.add(tierLabel);
        
        // Quantità se > 0
        if (quantity > 0) {
            const qtyLabel = scene.add.text(halfSize - 8, halfSize - 10, `${quantity}`, {
                fontFamily: 'Cinzel, serif',
                fontSize: '10px',
                color: '#ffffff',
                fontStyle: 'bold',
                stroke: '#000000',
                strokeThickness: 2
            }).setOrigin(0.5);
            container.add(qtyLabel);
        }
    }
    
    // Hitarea interattiva
    if (isUnlocked && onClick) {
        const hit = scene.add.rectangle(0, 0, size, size, 0x000000, 0)
            .setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => onClick(item));
        hit.on('pointerover', () => {
            g.clear();
            g.fillStyle(tierInfo.bg, 0.95);
            g.fillRoundedRect(-halfSize, -halfSize, size, size, 6);
            g.lineStyle(3, COLORS.gold, 1);
            g.strokeRoundedRect(-halfSize, -halfSize, size, size, 6);
        });
        hit.on('pointerout', () => {
            g.clear();
            g.fillStyle(tierInfo.bg, isOwned ? 0.95 : 0.5);
            g.fillRoundedRect(-halfSize, -halfSize, size, size, 6);
            g.lineStyle(2, tierInfo.border, isOwned ? 1 : 0.6);
            g.strokeRoundedRect(-halfSize, -halfSize, size, size, 6);
        });
        container.add(hit);
    }
    
    return container;
}

/**
 * Verifica se il player possiede un item specifico
 */
function playerOwnsItem(player, itemId) {
    if (!player) return false;
    const inInventory = player.inventory?.some(i => i.id === itemId);
    const inEquipment = Object.values(player.equipment || {}).some(e => e?.id === itemId);
    return inInventory || inEquipment;
}

/**
 * Verifica se un item è sbloccato (richiede tier precedente dello stesso tipo)
 * Tier 1 è sempre sbloccato, tier 2+ richiede possesso del tier precedente
 */
function isItemUnlocked(item, items, player) {
    const tier = item.tier || 1;
    
    // Tier 1 è sempre disponibile (se soddisfa reqAsc)
    if (tier <= 1) {
        return (item.reqAsc || 0) <= (player?.ascension?.times || 0);
    }
    
    // Verifica reqAsc
    if ((item.reqAsc || 0) > (player?.ascension?.times || 0)) {
        return false;
    }
    
    // Trova l'item dello stesso tipo con tier precedente
    const itemType = item.type || item.slot;
    const prevTierItem = items.find(i => 
        (i.type === itemType || i.slot === itemType) && 
        i.tier === tier - 1
    );
    
    // Se non esiste tier precedente, sbloccato
    if (!prevTierItem) return true;
    
    // Richiede possesso del tier precedente
    return playerOwnsItem(player, prevTierItem.id);
}

/**
 * Disegna griglia di item
 */
export function drawItemGrid(scene, x, y, items, options = {}) {
    const {
        cols = 4,
        cellSize = 64,
        gap = 8,
        player = null,
        onItemClick = null,
        allItems = [] // Tutti gli item dello stesso tipo per check tier
    } = options;
    
    const container = scene.add.container(x, y);
    const itemsToCheck = allItems.length > 0 ? allItems : items;
    
    items.forEach((item, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cellX = col * (cellSize + gap);
        const cellY = row * (cellSize + gap);
        
        // Verifica se il player possiede l'item
        const isOwned = playerOwnsItem(player, item.id);
        
        // Verifica se sbloccato (tier precedente + reqAsc)
        const isUnlocked = isItemUnlocked(item, itemsToCheck, player);
        
        // Conta quantità in inventario
        const quantity = player?.inventory?.filter(i => i.id === item.id).length || 0;
        
        const cell = drawItemCell(scene, cellX + cellSize/2, cellY + cellSize/2, cellSize, {
            item,
            isOwned,
            isUnlocked,
            quantity,
            onClick: onItemClick
        });
        
        container.add(cell);
    });
    
    return container;
}

/**
 * Disegna pannello dettaglio item
 */
export function drawItemDetail(scene, x, y, w, h, item, options = {}) {
    const { player, onBuy, onEquip, allItems = [] } = options;
    const container = scene.add.container(x, y);
    
    if (!item) return container;
    
    const tier = item.tier || 1;
    const tierInfo = TIER_COLORS[tier] || TIER_COLORS[1];
    
    // Pannello background
    const panelG = scene.add.graphics();
    panelG.fillStyle(COLORS.panelDark, 0.95);
    panelG.fillRoundedRect(0, 0, w, h, 6);
    panelG.lineStyle(2, tierInfo.border, 0.8);
    panelG.strokeRoundedRect(0, 0, w, h, 6);
    container.add(panelG);
    
    // === ICONA GRANDE ITEM ===
    const iconSize = 64;
    const iconX = w - iconSize/2 - 15;
    const iconY = 50;
    
    // Background icona con colore tier
    const iconBg = scene.add.graphics();
    iconBg.fillStyle(tierInfo.bg, 0.8);
    iconBg.fillRoundedRect(iconX - iconSize/2, iconY - iconSize/2, iconSize, iconSize, 6);
    iconBg.lineStyle(2, tierInfo.border, 1);
    iconBg.strokeRoundedRect(iconX - iconSize/2, iconY - iconSize/2, iconSize, iconSize, 6);
    container.add(iconBg);
    
    // Placeholder lettera
    const iconFallback = scene.add.text(iconX, iconY, item.name?.charAt(0) || '?', {
        fontFamily: 'Cinzel, serif',
        fontSize: '32px',
        color: tierInfo.hex
    }).setOrigin(0.5);
    container.add(iconFallback);
    
    // Carica texture on-demand
    loadItemTexture(scene, item.id).then(textureKey => {
        if (textureKey && container.scene) {
            iconFallback.destroy();
            const icon = scene.add.image(iconX, iconY, textureKey)
                .setDisplaySize(iconSize - 8, iconSize - 8);
            container.add(icon);
        }
    });
    
    // Nome item
    const name = addFantasyText(scene, 10, 10, item.name, {
        ...FONT_STYLES.title,
        fontSize: '14px',
        color: tierInfo.hex
    });
    container.add(name);
    
    // Tier label
    const tierText = addFantasyText(scene, w - iconSize - 25, 10, tierInfo.label, {
        ...FONT_STYLES.small,
        fontSize: '10px',
        color: tierInfo.hex
    }).setOrigin(1, 0);
    container.add(tierText);
    
    // Statistiche
    let statY = 35;
    if (item.bonuses) {
        Object.entries(item.bonuses).forEach(([stat, val]) => {
            const statLabel = {
                atk: '⚔️ ATK',
                hp: '❤️ HP',
                critChance: '🎯 Crit%',
                critDamage: '💥 CritDmg'
            }[stat] || stat;
            
            const valStr = stat.includes('crit') ? `+${(val * 100).toFixed(0)}%` : `+${val}`;
            const statText = addFantasyText(scene, 10, statY, `${statLabel}: ${valStr}`, {
                ...FONT_STYLES.small,
                color: '#a3e635'
            });
            container.add(statText);
            statY += 18;
        });
    }
    
    // Verifica requisiti: oro + tier precedente
    const hasGold = player && player.gold >= (item.price || 0);
    const isUnlocked = isItemUnlocked(item, allItems, player);
    const canBuy = hasGold && isUnlocked;
    
    // Messaggio requisito tier precedente
    if (!isUnlocked && tier > 1) {
        const reqText = addFantasyText(scene, 10, h - 55, `🔒 Richiede T${tier - 1}`, {
            ...FONT_STYLES.small,
            fontSize: '10px',
            color: '#ef4444'
        });
        container.add(reqText);
    }
    
    // Prezzo
    const priceText = addFantasyText(scene, 10, h - 35, `💰 ${item.price || 0}g`, {
        ...FONT_STYLES.body,
        color: hasGold ? '#fbbf24' : '#ef4444'
    });
    container.add(priceText);
    
    // Pulsante Compra
    if (onBuy) {
        const buyBtn = scene.add.graphics();
        buyBtn.fillStyle(canBuy ? COLORS.success : COLORS.panelMedium, 0.9);
        buyBtn.fillRoundedRect(w - 80, h - 40, 70, 30, 4);
        buyBtn.lineStyle(1, canBuy ? COLORS.heroGreen : COLORS.borderBrown, 0.8);
        buyBtn.strokeRoundedRect(w - 80, h - 40, 70, 30, 4);
        container.add(buyBtn);
        
        const buyLabel = scene.add.text(w - 45, h - 25, 'Compra', {
            fontFamily: 'Cinzel, serif',
            fontSize: '11px',
            color: canBuy ? '#ffffff' : '#6b7280'
        }).setOrigin(0.5);
        container.add(buyLabel);
        
        if (canBuy) {
            const buyHit = scene.add.rectangle(w - 45, h - 25, 70, 30, 0x000000, 0)
                .setInteractive({ useHandCursor: true });
            buyHit.on('pointerdown', () => onBuy(item));
            container.add(buyHit);
        }
    }
    
    return container;
}
