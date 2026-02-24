#!/usr/bin/env python3
"""
Asset Generator for IdleCodex
Legge asset_prompts.toml e genera tutte le immagini con Pollinations.ai + rembg
"""

import tomllib
import requests
import urllib.parse
import time
import os
from pathlib import Path
from PIL import Image
from rembg import remove
from io import BytesIO

# Configurazione
TOML_PATH = Path("./assets/textures/asset_prompts.toml")
PET_TOML_PATH = Path("./assets/textures/pet_prompts.toml")
BASE_DIR = Path("./assets/textures")
TIMEOUT = 180
DELAY_BETWEEN = 2  # secondi tra richieste per non sovraccaricare

# Mapping categorie -> sottocartelle
FOLDER_MAP = {
    "icons.consumables": "icons/consumables",
    "icons.ui": "icons/ui",
    "icons.swords": "icons/swords",
    "icons.staves": "icons/staves",
    "icons.bows": "icons/bows",
    "icons.helmets": "icons/helmets",
    "icons.bracers": "icons/bracers",
    "icons.boots": "icons/boots",
    "portraits.base_classes": "portraits/classes",
    "portraits.subclasses": "portraits/classes",
    "portraits.advanced_classes": "portraits/classes",
    "portraits.enemies.common": "portraits/enemies",
    "portraits.enemies.elite_light": "portraits/enemies",
    "portraits.enemies.elite_strong": "portraits/enemies",
    "portraits.enemies.noble": "portraits/enemies",
    "portraits.enemies.apocalyptic": "portraits/enemies",
    "portraits.bosses": "portraits/bosses",
    "sprites.enemies": "sprites/enemies",
    "sprites.bosses": "sprites/bosses",
    "backgrounds": "backgrounds",
}


def generate_image(prompt: str, width: int, height: int, remove_bg: bool = True) -> Image.Image | None:
    """Genera immagine con Pollinations.ai e rimuove sfondo"""
    encoded = urllib.parse.quote(prompt)
    seed = int(time.time() * 1000) % 999999999
    url = f"https://image.pollinations.ai/prompt/{encoded}?width={width}&height={height}&seed={seed}&nologo=true&model=flux"
    
    try:
        response = requests.get(url, timeout=TIMEOUT)
        if response.status_code == 200:
            img = Image.open(BytesIO(response.content))
            if remove_bg:
                img = remove(img)
            return img
        else:
            print(f"  ❌ HTTP {response.status_code}")
            return None
    except Exception as e:
        print(f"  ❌ Errore: {e}")
        return None


def process_category(category_path: str, data: dict, width: int, height: int):
    """Processa una categoria di asset"""
    folder = FOLDER_MAP.get(category_path, "misc")
    output_dir = BASE_DIR / folder
    output_dir.mkdir(parents=True, exist_ok=True)
    
    # Per backgrounds non rimuovere sfondo
    remove_bg = category_path != "backgrounds"
    
    items = [(k, v) for k, v in data.items() if isinstance(v, dict) and "filename" in v]
    total = len(items)
    
    print(f"\n📁 {category_path} ({total} asset) -> {folder}/")
    
    for idx, (key, item) in enumerate(items, 1):
        filename = item["filename"]
        prompt = item["prompt"]
        output_path = output_dir / filename
        
        # Skip se esiste già
        if output_path.exists():
            print(f"  [{idx}/{total}] ⏭️  {filename} (esiste già)")
            continue
        
        print(f"  [{idx}/{total}] 🎨 {filename}...", end=" ", flush=True)
        
        img = generate_image(prompt, width, height, remove_bg)
        if img:
            img.save(output_path, "PNG")
            print("✅")
        else:
            print("❌")
        
        # Delay tra richieste
        if idx < total:
            time.sleep(DELAY_BETWEEN)


def get_nested(data: dict, path: str) -> dict | None:
    """Ottieni dizionario nested da path tipo 'a.b.c'"""
    keys = path.split(".")
    current = data
    for key in keys:
        if isinstance(current, dict) and key in current:
            current = current[key]
        else:
            return None
    return current if isinstance(current, dict) else None


def main():
    print("=" * 60)
    print("🎮 IdleCodex Asset Generator")
    print("=" * 60)
    
    # Carica TOML
    with open(TOML_PATH, "rb") as f:
        config = tomllib.load(f)
    
    # Conta totale
    total_assets = 0
    for cat_path in FOLDER_MAP.keys():
        cat_data = get_nested(config, cat_path)
        if cat_data:
            items = [k for k, v in cat_data.items() if isinstance(v, dict) and "filename" in v]
            total_assets += len(items)
    
    print(f"\n📊 Totale asset da generare: {total_assets}")
    print(f"⏱️  Tempo stimato: ~{total_assets * (TIMEOUT/60 + DELAY_BETWEEN/60):.0f} minuti max\n")
    
    # Processa ogni categoria asset principale
    for cat_path in FOLDER_MAP.keys():
        cat_data = get_nested(config, cat_path)
        if not cat_data:
            continue
        
        # Trova width/height dalla categoria parent
        parent_path = ".".join(cat_path.split(".")[:-1]) if "." in cat_path else cat_path
        parent_data = get_nested(config, parent_path) or cat_data
        
        width = cat_data.get("width") or parent_data.get("width", 64)
        height = cat_data.get("height") or parent_data.get("height", 64)
        
        process_category(cat_path, cat_data, width, height)

    # Processa pet prompts dedicati se presenti
    if PET_TOML_PATH.exists():
        print("\n🐾 Generazione pet portraits da pet_prompts.toml")
        with open(PET_TOML_PATH, "rb") as f:
            pet_cfg = tomllib.load(f)
        output_dir = BASE_DIR / "portraits" / "pets"
        output_dir.mkdir(parents=True, exist_ok=True)
        width = int(pet_cfg.get("settings", {}).get("width", 256))
        height = int(pet_cfg.get("settings", {}).get("height", 256))
        pets = pet_cfg.get("pet", {})
        total = len(pets)
        for idx, (pet_id, data) in enumerate(pets.items(), 1):
            filename = f"pet_{pet_id}.png"
            output_path = output_dir / filename
            if output_path.exists():
                print(f"  [{idx}/{total}] ⏭️  {filename} (esiste già)")
                continue
            prompt = data.get("prompt", "")
            if not prompt:
                print(f"  [{idx}/{total}] ⚠️  prompt mancante per {pet_id}")
                continue
            print(f"  [{idx}/{total}] 🎨 {filename}...", end=" ", flush=True)
            img = generate_image(prompt, width, height, remove_bg=True)
            if img:
                img.save(output_path, "PNG")
                print("✅")
            else:
                print("❌")
            if idx < total:
                time.sleep(DELAY_BETWEEN)

    print("\n" + "=" * 60)
    print("✅ Generazione completata!")
    print("=" * 60)


if __name__ == "__main__":
    main()
