# start-game.ps1 - Avvia il server di sviluppo per Idle Isekai Trials
Write-Host "🎮 Idle Isekai Trials - Avvio..." -ForegroundColor Cyan
Write-Host ""

# Verifica Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js non trovato! Installalo da https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Vai nella cartella del gioco
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

Write-Host "📂 Directory: $scriptDir" -ForegroundColor Gray
Write-Host "🚀 Avvio server su http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "Premi Ctrl+C per fermare il server" -ForegroundColor Yellow
Write-Host ""

# Avvia il server
node server.js
