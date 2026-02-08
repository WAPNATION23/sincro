# Script para mantener el servidor Expo corriendo
# Si el tunnel se cae, reinicia automáticamente

$sincroPath = "C:\Users\micha\sincro"

while ($true) {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "Iniciando servidor Expo con tunnel..." -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    
    Set-Location $sincroPath
    
    # Iniciar Expo con tunnel
    npx expo start --tunnel --port 8085
    
    Write-Host ""
    Write-Host "El servidor se detuvo. Reiniciando en 5 segundos..." -ForegroundColor Yellow
    Write-Host "Presiona Ctrl+C dos veces para salir completamente." -ForegroundColor Yellow
    
    Start-Sleep -Seconds 5
}
