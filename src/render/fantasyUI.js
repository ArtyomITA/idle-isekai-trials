// @file fantasyUI.js - Componenti UI stile fantasy medievale
// Colori, bordi decorati, font fantasy per un look RPG autentico

// ============================================================================
// PALETTE COLORI FANTASY
// ============================================================================

export const COLORS = {
    // Backgrounds
    bgDark: 0x0a0d14,
    bgWarm: 0x12100e,
    panel: 0x1a1510,
    panelLight: 0x2a2318,
    panelDark: 0x0f0c08,
    
    // Accenti
    gold: 0xd4af37,
    goldBright: 0xffd700,
    goldDark: 0x8b7355,
    copper: 0xb87333,
    bronze: 0xcd7f32,
    
    // Colori funzionali
    green: 0x5fa052,
    greenBright: 0x7ec870,
    red: 0xa83232,
    redBright: 0xc94a4a,
    blue: 0x4a7a9e,
    blueBright: 0x6a9abe,
    purple: 0x9b6dff,
    
    // Testo
    text: 0xe8dcc4,
    textLight: 0xf5ecd7,
    textMuted: 0x8a7d6a,
    textDark: 0x5a5040,
    
    // Bordi
    border: 0x3d3426,
    borderLight: 0x5a4d3a,
    borderGold: 0x8b7355,
    
    // HP/Stats
    hpGreen: 0x4a7a3a,
    hpRed: 0x8a3a3a,
    mana: 0x3a5a8a,
    xp: 0x7a5a9a,
};

// ============================================================================
// STILI TESTO FANTASY
// ============================================================================

export const TEXT_STYLES = {
    title: {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '32px',
        color: '#ffd700',
        stroke: '#000000',
        strokeThickness: 3,
        shadow: { offsetX: 2, offsetY: 2, color: '#000', blur: 4, fill: true }
    },
    subtitle: {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '20px',
        color: '#d4af37',
        stroke: '#1a1510',
        strokeThickness: 2
    },
    heading: {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '18px',
        color: '#e8dcc4',
        fontStyle: 'bold'
    },
    body: {
        fontFamily: 'Crimson Text, Georgia, serif',
        fontSize: '14px',
        color: '#e8dcc4'
    },
    bodySmall: {
        fontFamily: 'Crimson Text, Georgia, serif',
        fontSize: '12px',
        color: '#8a7d6a'
    },
    label: {
        fontFamily: 'Crimson Text, Georgia, serif',
        fontSize: '13px',
        color: '#d4af37'
    },
    stat: {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '14px',
        color: '#e8dcc4',
        fontStyle: 'bold'
    },
    button: {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '14px',
        color: '#1a1510',
        fontStyle: 'bold'
    },
    buttonLight: {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '13px',
        color: '#e8dcc4'
    },
    small: {
        fontFamily: 'Crimson Text, Georgia, serif',
        fontSize: '11px',
        color: '#e8dcc4'
    }
};

// Alias per compatibilità
export const FONT_STYLES = TEXT_STYLES;

// Colori in formato hex string per Phaser text
COLORS.goldHex = '#d4af37';
COLORS.textLightHex = '#f5ecd7';
COLORS.textMutedHex = '#8a7d6a';
COLORS.dangerHex = '#c94a4a';
COLORS.successHex = '#5fa052';
COLORS.panelMedium = 0x1f1a14;
COLORS.heroGreen = 0x4ade80;
COLORS.success = 0x22c55e;
COLORS.danger = 0xef4444;
COLORS.borderBrown = 0x5a4d3a;

// ============================================================================
// FUNZIONI DISEGNO UI FANTASY
// ============================================================================

/**
 * Disegna un pannello fantasy con bordo decorato
 */
export function drawFantasyPanel(scene, x, y, w, h, options = {}) {
    const {
        fill = COLORS.panel,
        fillAlpha = 0.95,
        borderColor = COLORS.borderGold,
        cornerSize = 12,
        hasInnerGlow = true,
        isGolden = false
    } = options;
    
    const g = scene.add.graphics();
    
    // Sfondo principale
    g.fillStyle(fill, fillAlpha);
    g.fillRoundedRect(x - w/2, y - h/2, w, h, 4);
    
    // Bordo interno scuro (profondità)
    g.lineStyle(3, COLORS.panelDark, 0.8);
    g.strokeRoundedRect(x - w/2 + 2, y - h/2 + 2, w - 4, h - 4, 3);
    
    // Bordo principale
    const mainBorder = isGolden ? COLORS.gold : borderColor;
    g.lineStyle(2, mainBorder, 1);
    g.strokeRoundedRect(x - w/2, y - h/2, w, h, 4);
    
    // Angoli decorativi
    drawCornerOrnaments(g, x, y, w, h, cornerSize, mainBorder);
    
    // Glow interno opzionale
    if (hasInnerGlow) {
        g.lineStyle(1, isGolden ? COLORS.goldBright : COLORS.borderLight, 0.3);
        g.strokeRoundedRect(x - w/2 + 4, y - h/2 + 4, w - 8, h - 8, 2);
    }
    
    return g;
}

/**
 * Disegna ornamenti agli angoli
 */
function drawCornerOrnaments(g, x, y, w, h, size, color) {
    const corners = [
        { cx: x - w/2, cy: y - h/2, sx: 1, sy: 1 },   // top-left
        { cx: x + w/2, cy: y - h/2, sx: -1, sy: 1 },  // top-right
        { cx: x - w/2, cy: y + h/2, sx: 1, sy: -1 },  // bottom-left
        { cx: x + w/2, cy: y + h/2, sx: -1, sy: -1 }  // bottom-right
    ];
    
    g.lineStyle(2, color, 1);
    
    corners.forEach(c => {
        // Linea orizzontale
        g.lineBetween(c.cx, c.cy, c.cx + size * c.sx, c.cy);
        // Linea verticale
        g.lineBetween(c.cx, c.cy, c.cx, c.cy + size * c.sy);
        // Piccolo diamante all'angolo
        const dx = c.cx + 3 * c.sx;
        const dy = c.cy + 3 * c.sy;
        g.fillStyle(color, 1);
        g.fillCircle(dx, dy, 2);
    });
}

/**
 * Disegna una barra HP/XP stile fantasy
 */
export function drawFantasyBar(g, x, y, w, h, value, maxValue, options = {}) {
    const {
        type = 'hp', // 'hp', 'xp', 'mana'
        showBorder = true
    } = options;
    
    g.clear();
    
    // Colori per tipo
    let fillColor, bgColor;
    switch(type) {
        case 'xp':
            fillColor = COLORS.xp;
            bgColor = 0x2a2030;
            break;
        case 'mana':
            fillColor = COLORS.mana;
            bgColor = 0x1a2030;
            break;
        default: // hp
            fillColor = value > maxValue * 0.3 ? COLORS.hpGreen : COLORS.hpRed;
            bgColor = 0x1a1510;
    }
    
    // Sfondo barra
    g.fillStyle(bgColor, 1);
    g.fillRoundedRect(x, y, w, h, 3);
    
    // Riempimento
    const fillWidth = Math.max(0, (value / maxValue) * (w - 4));
    g.fillStyle(fillColor, 1);
    g.fillRoundedRect(x + 2, y + 2, fillWidth, h - 4, 2);
    
    // Highlight
    g.fillStyle(0xffffff, 0.15);
    g.fillRoundedRect(x + 2, y + 2, fillWidth, (h - 4) / 2, 2);
    
    // Bordo
    if (showBorder) {
        g.lineStyle(1, COLORS.borderGold, 0.8);
        g.strokeRoundedRect(x, y, w, h, 3);
    }
}

/**
 * Disegna un separatore decorativo orizzontale
 */
export function drawDivider(scene, x, y, w) {
    const g = scene.add.graphics();
    
    // Linea centrale
    g.lineStyle(1, COLORS.borderGold, 0.6);
    g.lineBetween(x - w/2, y, x + w/2, y);
    
    // Diamante centrale
    g.fillStyle(COLORS.gold, 0.8);
    g.fillCircle(x, y, 3);
    
    // Punti laterali
    g.fillCircle(x - w/4, y, 2);
    g.fillCircle(x + w/4, y, 2);
    
    return g;
}

/**
 * Disegna icona decorativa per stat
 */
export function drawStatIcon(scene, x, y, type) {
    const g = scene.add.graphics();
    const size = 10;
    
    switch(type) {
        case 'hp':
            // Cuore
            g.fillStyle(COLORS.redBright, 1);
            g.fillCircle(x - 3, y - 2, 5);
            g.fillCircle(x + 3, y - 2, 5);
            g.fillTriangle(x - 7, y, x + 7, y, x, y + 8);
            break;
        case 'atk':
            // Spada
            g.fillStyle(COLORS.textLight, 1);
            g.fillTriangle(x, y - 8, x - 3, y + 4, x + 3, y + 4);
            g.fillRect(x - 5, y + 2, 10, 3);
            break;
        case 'crit':
            // Stella
            g.fillStyle(COLORS.goldBright, 1);
            drawStar(g, x, y, 5, 8, 4);
            break;
        case 'gold':
            // Moneta
            g.fillStyle(COLORS.gold, 1);
            g.fillCircle(x, y, 8);
            g.lineStyle(2, COLORS.goldDark, 1);
            g.strokeCircle(x, y, 8);
            break;
    }
    
    return g;
}

function drawStar(g, cx, cy, points, outerR, innerR) {
    const step = Math.PI / points;
    g.beginPath();
    for (let i = 0; i < 2 * points; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const angle = i * step - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
    }
    g.closePath();
    g.fillPath();
}

/**
 * Crea testo con stile fantasy predefinito
 * @param {Phaser.Scene} scene
 * @param {number} x
 * @param {number} y
 * @param {string} text
 * @param {string|object} styleOrName - nome stile ('body', 'title', etc) o oggetto stile diretto
 */
export function addFantasyText(scene, x, y, text, styleOrName = 'body') {
    let style;
    if (typeof styleOrName === 'string') {
        style = TEXT_STYLES[styleOrName] || TEXT_STYLES.body;
    } else {
        // Oggetto stile passato direttamente
        style = { ...TEXT_STYLES.body, ...styleOrName };
    }
    const txt = scene.add.text(x, y, text, style);
    return txt;
}

/**
 * Disegna angoli decorativi per pannelli fantasy
 */
export function drawDecorativeCorners(scene, cx, cy, w, h) {
    const g = scene.add.graphics();
    const halfW = w / 2;
    const halfH = h / 2;
    const cornerSize = 12;
    
    g.lineStyle(2, COLORS.gold, 0.8);
    
    // Angolo top-left
    g.beginPath();
    g.moveTo(cx - halfW + 5, cy - halfH + cornerSize + 5);
    g.lineTo(cx - halfW + 5, cy - halfH + 5);
    g.lineTo(cx - halfW + cornerSize + 5, cy - halfH + 5);
    g.strokePath();
    
    // Angolo top-right
    g.beginPath();
    g.moveTo(cx + halfW - cornerSize - 5, cy - halfH + 5);
    g.lineTo(cx + halfW - 5, cy - halfH + 5);
    g.lineTo(cx + halfW - 5, cy - halfH + cornerSize + 5);
    g.strokePath();
    
    // Angolo bottom-left
    g.beginPath();
    g.moveTo(cx - halfW + 5, cy + halfH - cornerSize - 5);
    g.lineTo(cx - halfW + 5, cy + halfH - 5);
    g.lineTo(cx - halfW + cornerSize + 5, cy + halfH - 5);
    g.strokePath();
    
    // Angolo bottom-right
    g.beginPath();
    g.moveTo(cx + halfW - cornerSize - 5, cy + halfH - 5);
    g.lineTo(cx + halfW - 5, cy + halfH - 5);
    g.lineTo(cx + halfW - 5, cy + halfH - cornerSize - 5);
    g.strokePath();
    
    return g;
}

/**
 * Disegna un pulsante fantasy interattivo con testo e callback
 */
export function drawFantasyButton(scene, x, y, w, h, label, onClick, options = {}) {
    const {
        color = COLORS.gold,
        borderColor = COLORS.goldDark,
        textColor = '#1a1510',
        fontSize = '13px',
        isEnabled = true
    } = options;
    
    const container = scene.add.container(x, y);
    const g = scene.add.graphics();
    
    const btnFill = isEnabled ? color : COLORS.textDark;
    const btnBorder = isEnabled ? borderColor : COLORS.border;
    
    // Ombra
    g.fillStyle(0x000000, 0.4);
    g.fillRoundedRect(-w/2 + 2, -h/2 + 2, w, h, 5);
    
    // Sfondo pulsante
    g.fillStyle(btnFill, isEnabled ? 0.95 : 0.5);
    g.fillRoundedRect(-w/2, -h/2, w, h, 5);
    
    // Highlight superiore
    g.fillStyle(0xffffff, 0.15);
    g.fillRoundedRect(-w/2 + 2, -h/2 + 2, w - 4, h/3, 3);
    
    // Bordo
    g.lineStyle(2, btnBorder, 1);
    g.strokeRoundedRect(-w/2, -h/2, w, h, 5);
    
    // Testo
    const txt = scene.add.text(0, 0, label, {
        fontFamily: 'Cinzel, serif',
        fontSize: fontSize,
        color: textColor,
        fontStyle: 'bold'
    }).setOrigin(0.5);
    
    container.add([g, txt]);
    
    // Hitarea interattiva
    const hitArea = scene.add.rectangle(0, 0, w, h, 0x000000, 0).setInteractive({useHandCursor: isEnabled});
    container.add(hitArea);
    
    if (isEnabled && onClick) {
        hitArea.on('pointerdown', onClick);
        hitArea.on('pointerover', () => {
            g.clear();
            g.fillStyle(0x000000, 0.4);
            g.fillRoundedRect(-w/2 + 2, -h/2 + 2, w, h, 5);
            g.fillStyle(btnFill, 1);
            g.fillRoundedRect(-w/2, -h/2, w, h, 5);
            g.fillStyle(0xffffff, 0.25);
            g.fillRoundedRect(-w/2 + 2, -h/2 + 2, w - 4, h/3, 3);
            g.lineStyle(3, COLORS.gold, 1);
            g.strokeRoundedRect(-w/2, -h/2, w, h, 5);
        });
        hitArea.on('pointerout', () => {
            g.clear();
            g.fillStyle(0x000000, 0.4);
            g.fillRoundedRect(-w/2 + 2, -h/2 + 2, w, h, 5);
            g.fillStyle(btnFill, 0.95);
            g.fillRoundedRect(-w/2, -h/2, w, h, 5);
            g.fillStyle(0xffffff, 0.15);
            g.fillRoundedRect(-w/2 + 2, -h/2 + 2, w - 4, h/3, 3);
            g.lineStyle(2, btnBorder, 1);
            g.strokeRoundedRect(-w/2, -h/2, w, h, 5);
        });
    }
    
    return container;
}

/**
 * Disegna cornice per ritratto personaggio
 */
export function drawPortraitFrame(scene, x, y, size, options = {}) {
    const {
        isHero = true,
        isBoss = false,
        borderWidth = 3
    } = options;
    
    const g = scene.add.graphics();
    const halfSize = size / 2;
    
    // Colore bordo basato sul tipo
    let borderColor = isHero ? COLORS.green : COLORS.red;
    if (isBoss) borderColor = COLORS.goldBright;
    
    // Sfondo scuro
    g.fillStyle(COLORS.panelDark, 0.9);
    g.fillRoundedRect(x - halfSize - 4, y - halfSize - 4, size + 8, size + 8, 4);
    
    // Bordo principale
    g.lineStyle(borderWidth, borderColor, 1);
    g.strokeRoundedRect(x - halfSize - 2, y - halfSize - 2, size + 4, size + 4, 3);
    
    // Bordo interno glow
    g.lineStyle(1, borderColor, 0.4);
    g.strokeRoundedRect(x - halfSize, y - halfSize, size, size, 2);
    
    // Angoli decorativi per boss
    if (isBoss) {
        const cornerOffset = halfSize + 4;
        g.fillStyle(COLORS.goldBright, 1);
        // Corona in alto
        g.fillTriangle(x, y - cornerOffset - 12, x - 8, y - cornerOffset, x + 8, y - cornerOffset);
        g.fillTriangle(x - 6, y - cornerOffset - 8, x - 12, y - cornerOffset, x, y - cornerOffset);
        g.fillTriangle(x + 6, y - cornerOffset - 8, x, y - cornerOffset, x + 12, y - cornerOffset);
    }
    
    return g;
}
