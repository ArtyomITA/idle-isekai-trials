# @file cloud_texture_mcp.py - Server MCP per generazione texture via Pollinations.ai + HuggingFace fallback
from mcp.server.fastmcp import FastMCP
import requests
import os
import time
import urllib.parse
import base64

mcp = FastMCP("CloudTextureFactory")

ASSETS_DIR = "./assets/textures"
os.makedirs(ASSETS_DIR, exist_ok=True)

HF_TOKEN = os.environ.get("HF_TOKEN", "")  # set env var HF_TOKEN before use
HF_MODEL = "black-forest-labs/FLUX.1-schnell"

def generate_with_pollinations(prompt: str, width: int, height: int) -> bytes | None:
    """Prova Pollinations.ai prima"""
    encoded = urllib.parse.quote(prompt)
    seed = int(time.time())
    url = f"https://image.pollinations.ai/prompt/{encoded}?width={width}&height={height}&seed={seed}&nologo=true&model=flux"
    try:
        response = requests.get(url, timeout=90)
        if response.status_code == 200:
            return response.content
    except:
        pass
    return None

def generate_with_huggingface(prompt: str, width: int, height: int) -> bytes | None:
    """Fallback su HuggingFace Inference API"""
    url = f"https://api-inference.huggingface.co/models/{HF_MODEL}"
    headers = {"Authorization": f"Bearer {HF_TOKEN}"}
    payload = {"inputs": prompt, "parameters": {"width": width, "height": height}}
    try:
        response = requests.post(url, headers=headers, json=payload, timeout=120)
        if response.status_code == 200:
            return response.content
        print(f"[HF] Status: {response.status_code} - {response.text[:100]}")
    except Exception as e:
        print(f"[HF] Error: {e}")
    return None

def generate_image(prompt: str, width: int, height: int) -> bytes | None:
    """Prova Pollinations, poi HuggingFace come fallback"""
    print(f"[CloudTexture] Trying Pollinations...")
    img = generate_with_pollinations(prompt, width, height)
    if img:
        print(f"[CloudTexture] ✓ Pollinations success")
        return img
    print(f"[CloudTexture] Pollinations failed, trying HuggingFace...")
    img = generate_with_huggingface(prompt, width, height)
    if img:
        print(f"[CloudTexture] ✓ HuggingFace success")
        return img
    return None

@mcp.tool()
def generate_texture(prompt: str, filename: str, style: str = "pixel art anime 2d", width: int = 128, height: int = 128) -> str:
    """
    Genera una texture usando Pollinations.ai + HuggingFace fallback.
    Salva in assets/textures/.
    
    Args:
        prompt: Descrizione asset (es. "fire sword item", "goblin enemy idle")
        filename: Nome file senza estensione
        style: Stile base (default: pixel art anime 2d)
        width: Larghezza in pixel (default 128 per sprite)
        height: Altezza in pixel (default 128 per sprite)
    """
    enhanced = f"{style}, {prompt}, transparent background, game sprite, clean edges, no text, high quality"
    print(f"[CloudTexture] Generando: {filename} ...")
    
    img = generate_image(enhanced, width, height)
    if img:
        path = f"{ASSETS_DIR}/{filename}.png"
        with open(path, "wb") as f:
            f.write(img)
        return f"✅ Salvato: {path} ({width}x{height}px)"
    return f"❌ Errore: entrambe le API hanno fallito"

@mcp.tool()
def generate_spritesheet(prompt: str, filename: str, frames: int = 4, style: str = "pixel art anime 2d") -> str:
    """
    Genera uno spritesheet con N frame orizzontali.
    
    Args:
        prompt: Descrizione animazione (es. "warrior walking animation")
        filename: Nome file senza estensione
        frames: Numero di frame (default 4)
        style: Stile base
    """
    enhanced = f"{style}, {prompt}, spritesheet {frames} frames horizontal, game animation, transparent background, consistent style"
    w = 128 * frames
    print(f"[CloudTexture] Generando spritesheet: {filename} ({frames} frames)...")
    
    img = generate_image(enhanced, w, 128)
    if img:
        path = f"{ASSETS_DIR}/{filename}.png"
        with open(path, "wb") as f:
            f.write(img)
        return f"✅ Spritesheet salvato: {path} ({w}x128px, {frames} frames)"
    return f"❌ Errore: entrambe le API hanno fallito"

@mcp.tool()
def generate_background(prompt: str, filename: str, style: str = "pixel art anime 2d") -> str:
    """
    Genera uno sfondo 960x540 (dimensione gioco).
    
    Args:
        prompt: Descrizione sfondo (es. "dark forest at night")
        filename: Nome file senza estensione
        style: Stile base
    """
    enhanced = f"{style}, {prompt}, game background, seamless, atmospheric, no characters, wide landscape"
    print(f"[CloudTexture] Generando background: {filename}...")
    
    img = generate_image(enhanced, 960, 540)
    if img:
        path = f"{ASSETS_DIR}/{filename}.png"
        with open(path, "wb") as f:
            f.write(img)
        return f"✅ Background salvato: {path} (960x540px)"
    return f"❌ Errore: entrambe le API hanno fallito"

@mcp.tool()
def generate_icon(prompt: str, filename: str, size: int = 64) -> str:
    """
    Genera un'icona quadrata (item, skill, etc).
    
    Args:
        prompt: Descrizione icona (es. "health potion red bottle")
        filename: Nome file senza estensione
        size: Dimensione in pixel (default 64)
    """
    enhanced = f"pixel art icon, {prompt}, game ui icon, clean edges, centered, transparent background, simple"
    print(f"[CloudTexture] Generando icona: {filename}...")
    
    img = generate_image(enhanced, size, size)
    if img:
        path = f"{ASSETS_DIR}/{filename}.png"
        with open(path, "wb") as f:
            f.write(img)
        return f"✅ Icona salvata: {path} ({size}x{size}px)"
    return f"❌ Errore: entrambe le API hanno fallito"

@mcp.tool()
def generate_character(prompt: str, filename: str, pose: str = "idle front facing") -> str:
    """
    Genera un personaggio/nemico singolo.
    
    Args:
        prompt: Descrizione personaggio (es. "elf warrior green armor")
        filename: Nome file senza estensione
        pose: Posa (default: idle front facing)
    """
    enhanced = f"pixel art anime 2d, {prompt}, {pose}, full body, game character sprite, transparent background, clean lines"
    print(f"[CloudTexture] Generando personaggio: {filename}...")
    
    img = generate_image(enhanced, 128, 192)
    if img:
        path = f"{ASSETS_DIR}/{filename}.png"
        with open(path, "wb") as f:
            f.write(img)
        return f"✅ Personaggio salvato: {path} (128x192px)"
    return f"❌ Errore: entrambe le API hanno fallito"

if __name__ == "__main__":
    mcp.run()
