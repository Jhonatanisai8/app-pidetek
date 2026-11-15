# Script auxiliar para conectar sesión y abrir el QR de WhatsApp en pantalla
$headers = @{"x-api-key" = "dev_secret_api_key_pedidoflow_12345"}
$sessionId = "sesion-demo"
$baseUrl = "http://127.0.0.1:3000/api/v1/whatsapp/sessions/$sessionId"

Write-Host "1. Solicitando inicio de conexión para '$sessionId'..." -ForegroundColor Cyan
Invoke-RestMethod -Method Post -Uri "$baseUrl/connect" -Headers $headers -ContentType "application/json" -Body "{}" | Out-Null

Write-Host "2. Esperando que WhatsApp genere el código QR (3 segundos)..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

Write-Host "3. Obteniendo código QR..." -ForegroundColor Cyan
$response = Invoke-RestMethod -Method Get -Uri "$baseUrl/qr" -Headers $headers

if ($response.qrDataUrl) {
    $base64Data = $response.qrDataUrl.Split(',')[1]
    $imageBytes = [Convert]::FromBase64String($base64Data)
    $qrFilePath = Join-Path $PSScriptRoot "qr.png"
    [IO.File]::WriteAllBytes($qrFilePath, $imageBytes)
    Write-Host "✅ ¡Código QR generado con éxito! Abriendo imagen en pantalla..." -ForegroundColor Green
    Start-Process $qrFilePath
} else {
    Write-Host "❌ No se pudo obtener el QR. Inténtalo de nuevo en unos segundos." -ForegroundColor Red
}
