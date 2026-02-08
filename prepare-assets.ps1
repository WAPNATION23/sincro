# 🚀 Script rápido para preparar assets

# Este script te ayuda a preparar los assets usando herramientas online

Write-Host "🎨 SINCRO - Preparador de Assets para Google Play" -ForegroundColor Magenta
Write-Host "=================================================" -ForegroundColor Magenta
Write-Host ""

# Verificar estructura
$playstorePath = "c:\Users\micha\sincro\assets\playstore"

if (Test-Path $playstorePath) {
    Write-Host "✅ Carpeta playstore existe" -ForegroundColor Green
} else {
    New-Item -ItemType Directory -Path $playstorePath -Force
    Write-Host "📁 Carpeta playstore creada" -ForegroundColor Yellow
}

# Listar archivos actuales
Write-Host ""
Write-Host "📂 Assets actuales en /assets:" -ForegroundColor Cyan
Get-ChildItem "c:\Users\micha\sincro\assets" -File | ForEach-Object {
    Write-Host "   - $($_.Name)" -ForegroundColor White
}

Write-Host ""
Write-Host "📂 Templates en /assets/playstore:" -ForegroundColor Cyan
Get-ChildItem $playstorePath -Recurse -File | ForEach-Object {
    Write-Host "   - $($_.Name)" -ForegroundColor White
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""
Write-Host "🔧 OPCIONES PARA CREAR ASSETS:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. ICONO 512x512:" -ForegroundColor Cyan
Write-Host "   → Abre assets/playstore/icon-512-template.svg en navegador"
Write-Host "   → O usa: https://www.canva.com/create/app-icons/"
Write-Host ""
Write-Host "2. FEATURE GRAPHIC 1024x500:" -ForegroundColor Cyan
Write-Host "   → Abre assets/playstore/feature-graphic-template.svg"
Write-Host "   → O usa: https://www.canva.com/search/templates?q=app%20store%20feature"
Write-Host ""
Write-Host "3. SCREENSHOTS 1080x1920:" -ForegroundColor Cyan
Write-Host "   → Usa: https://mockuphone.com/ para poner marcos"
Write-Host "   → O usa: https://www.canva.com/create/app-screenshots/"
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""
Write-Host "📱 PARA TOMAR SCREENSHOTS DE LA APP:" -ForegroundColor Yellow
Write-Host ""
Write-Host "   1. Inicia el proyecto:" -ForegroundColor White
Write-Host "      npx expo start" -ForegroundColor Green
Write-Host ""
Write-Host "   2. Abre en Android/iOS y toma screenshots de:" -ForegroundColor White
Write-Host "      - Dashboard (pantalla principal)"
Write-Host "      - Chat"
Write-Host "      - Calendario"
Write-Host "      - Finanzas"
Write-Host "      - Mini Juegos > Gusano Battle"
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""
Write-Host "✅ CHECKLIST:" -ForegroundColor Green
Write-Host "   [ ] icon-512.png      (512x512)"
Write-Host "   [ ] feature-graphic.png (1024x500)"
Write-Host "   [ ] screenshot-1.png   (1080x1920) - Dashboard"
Write-Host "   [ ] screenshot-2.png   (1080x1920) - Chat"
Write-Host "   [ ] screenshot-3.png   (1080x1920) - Otro"
Write-Host ""
Write-Host "💡 Tip: Mínimo 2 screenshots, recomendado 5" -ForegroundColor Yellow
Write-Host ""

# Abrir carpeta en explorador
Write-Host "¿Abrir carpeta de assets en el explorador? (S/N): " -ForegroundColor Cyan -NoNewline
$respuesta = Read-Host

if ($respuesta -eq "S" -or $respuesta -eq "s") {
    Start-Process explorer.exe $playstorePath
    Write-Host "📂 Abriendo carpeta..." -ForegroundColor Green
}

Write-Host ""
Write-Host "¡Éxito preparando los assets! 🎨" -ForegroundColor Magenta
