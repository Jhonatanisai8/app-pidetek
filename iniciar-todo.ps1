# ==============================================================
# Script de inicio rápido de toda la infraestructura (PedidoFlow)
# ==============================================================

Write-Host "`n🚀 Levantando infraestructura completa de PedidoFlow...`n" -ForegroundColor Cyan

# 1. Base de Datos y Redis (Docker)
Write-Host "1️⃣ Verificando contenedores Docker (PostgreSQL y Redis)..." -ForegroundColor Yellow
docker compose up -d

# 2. WhatsApp Gateway (Puerto 3001)
Write-Host "2️⃣ Iniciando WhatsApp Gateway (Puerto 3001)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\whatsapp-gateway'; Write-Host 'Iniciando WhatsApp Gateway en puerto 3001...' -ForegroundColor Green; npm run dev"

# 3. Backend Spring Boot (Puerto 8080)
Write-Host "3️⃣ Iniciando Backend Spring Boot (Puerto 8080)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; Write-Host 'Iniciando Backend Spring Boot en puerto 8080...' -ForegroundColor Green; mvn spring-boot:run"

# 4. Frontend React (Puerto 3000)
Write-Host "4️⃣ Iniciando Frontend React (Puerto 3000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; Write-Host 'Iniciando Frontend React en puerto 3000...' -ForegroundColor Green; npm run dev"

Write-Host "`n========================================================" -ForegroundColor Green
Write-Host "✅ ¡TODA LA INFRAESTRUCTURA HA SIDO DESPLEGADA!" -ForegroundColor Green
Write-Host "--------------------------------------------------------" -ForegroundColor White
Write-Host "📱 Frontend E-Commerce   : http://localhost:3000" -ForegroundColor Cyan
Write-Host "🤖 WhatsApp Gateway API  : http://127.0.0.1:3001" -ForegroundColor Cyan
Write-Host "📷 Visor QR WhatsApp     : http://127.0.0.1:3001/qr-view" -ForegroundColor Cyan
Write-Host "☕ Backend Spring Boot   : http://localhost:8080" -ForegroundColor Cyan
Write-Host "🐘 PostgreSQL (Docker)   : 127.0.0.1:5433 (pedidoflow_db)" -ForegroundColor Cyan
Write-Host "⚡ Redis (Docker)        : 127.0.0.1:6379" -ForegroundColor Cyan
Write-Host "========================================================`n" -ForegroundColor Green
