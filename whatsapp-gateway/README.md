# PedidoFlow — WhatsApp Gateway (Fase 1)

Servicio gateway independiente de WhatsApp construido con **Node.js**, **TypeScript**, **Fastify** y **Baileys** (`@whiskeysockets/baileys`). Diseñado para permitir la vinculación segura de cuentas de WhatsApp mediante código QR y normalizar la recepción de eventos para la plataforma de pedidos **PedidoFlow**.

---

## 1. Decisiones técnicas y arquitectura

Dado que el stack principal del proyecto es Java (Spring Boot) y React, este microservicio está diseñado de forma modular, desacoplada y con tipado estricto para facilitar su mantenimiento y futura integración.

```
whatsapp-gateway/
├── src/
│   ├── app.ts                               # Factoría de la aplicación Fastify y plugins
│   ├── server.ts                            # Punto de entrada HTTP y graceful shutdown
│   ├── config/
│   │   └── env.ts                           # Validación tipada de variables con Zod
│   ├── modules/
│   │   └── whatsapp/
│   │       ├── connection.manager.ts        # Ciclo de vida de sockets Baileys y estados
│   │       ├── session.repository.ts        # Persistencia de credenciales tras interfaz
│   │       ├── message.handler.ts           # Normalización de mensajes y deduplicación
│   │       ├── whatsapp.controller.ts       # Controladores HTTP y validación de entrada
│   │       ├── whatsapp.routes.ts           # Definición de rutas Fastify
│   │       ├── whatsapp.service.ts          # Orquestador del módulo WhatsApp
│   │       ├── whatsapp.types.ts            # Interfaces, modelos y estados de conexión
│   │       └── whatsapp.errors.ts           # Excepciones de dominio tipadas
│   ├── plugins/
│   │   ├── authentication.ts                # Validación timing-safe de API Key (x-api-key)
│   │   └── error-handler.ts                 # Manejador centralizado de errores
│   └── shared/
│       └── logger.ts                        # Logger estructurado Pino con redacción de secretos
├── tests/                                   # Suites automatizadas con Vitest (28 tests unitarios e integración)
├── sessions/                                # Directorio de almacenamiento de credenciales
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── Dockerfile
└── README.md
```

### Principales decisiones:

1. **Fastify en lugar de Express:**
   - Mayor rendimiento por petición, menor latencia y menor consumo de memoria.
   - Soporte nativo para TypeScript y arquitectura de plugins (`fastify-plugin`).
   - Integración nativa con Pino para logging estructurado en formato JSON.

2. **Versión estable de Baileys (`^6.7.24`):**
   - Utiliza la rama estable y probada de Baileys, evitando Release Candidates inestables que incorporan dependencias binarias en Rust no compiladas para todos los entornos.
   - Manejo seguro de la desconexión con `@hapi/boom` y detección de `DisconnectReason.loggedOut` (código 401).

3. **Máquina de estados de conexión:**
   Los estados posibles de una sesión son:
   - `DISCONNECTED`: Sesión inactiva o desconectada voluntariamente.
   - `CONNECTING`: Socket inicializado y negociando handshake.
   - `QR_REQUIRED`: Baileys generó un código QR pendiente de escaneo.
   - `CONNECTED`: Conexión establecida y verificada mediante el evento `open` de Baileys.
   - `RECONNECTING`: Conexión perdida inesperadamente; en proceso de reintento automático con backoff exponencial.
   - `LOGGED_OUT`: El usuario cerró la sesión desde el teléfono o el token fue revocado.
   - `ERROR`: Límite de reintentos superado o fallo irrecuperable.

4. **Desacoplamiento de la persistencia (`ISessionRepository`):**
   - `FileSystemSessionRepository` almacena credenciales por sesión en `sessions/:sessionId/`.
   - **Nota sobre limitaciones en producción:** El almacenamiento en sistema de archivos local es idóneo para desarrollo y pruebas en un único nodo. Para despliegues multi-pod en Kubernetes o contenedores sin volúmenes persistentes, se debe implementar `DatabaseSessionRepository` sobre PostgreSQL (utilizando `pgcrypto` o AES-256-GCM) y cerrojos distribuidos (Redis/Redlock).

5. **Protección contra sockets duplicados y condiciones de carrera:**
   - `ConnectionManager` implementa un registro de promesas en vuelo (`inFlightConnections`). Si llegan múltiples peticiones simultáneas de conexión para un mismo `sessionId`, comparten la misma promesa sin instanciar sockets duplicados.
   - Si la sesión ya se encuentra en estado `CONNECTED`, la petición es rechazada limpiamente con HTTP 409 (`SESSION_ALREADY_CONNECTED`).

6. **Seguridad y privacidad:**
   - **Autenticación:** Todos los endpoints bajo `/api/v1/*` exigen el header `x-api-key`. La validación utiliza comparación en tiempo constante (`crypto.timingSafeEqual`) para prevenir ataques de temporización (timing attacks).
   - **Prevención de Path Traversal:** Los identificadores de sesión se validan estrictamente mediante la expresión regular `^[a-zA-Z0-9_-]{1,64}$`, impidiendo accesos relativos (`../`).
   - **Redacción de logs:** Pino está configurado para omitir o redactar automáticamente claves de autenticación, cabeceras `x-api-key`, tokens y credenciales.
   - **CORS restrictivo:** No se permite origen abierto `*`. Solo se permiten orígenes de desarrollo autorizados o llamadas directas de servidor a servidor.
   - **Rate Limiting:** Protección contra fuerza bruta y bombardeo de peticiones mediante `@fastify/rate-limit`.

7. **Procesamiento y normalización de mensajes:**
   - Filtra y descarta mensajes emitidos por la propia cuenta (`fromMe: true`).
   - Deduplica mensajes mediante una caché LRU en memoria con TTL de 10 minutos.
   - Desenvuelve mensajes efímeros y de visualización única (`viewOnce`).
   - Define la interfaz `IWebhookForwarder` y `HttpWebhookForwarder` para enviar mensajes estructurados al backend Java mediante POST autenticado con cabecera `X-Webhook-Secret`.

---

## 2. Requisitos previos

- **Node.js**: Versión 20 LTS, 22 LTS o superior (compatible con v24).
- **npm**: Versión 10 o superior.
- **Teléfono móvil** con la aplicación de WhatsApp instalada y cámara funcional.

---

## 3. Instalación y configuración

### 1. Clonar e instalar dependencias
```bash
git clone <url-del-repositorio>
cd app-pidetek
npm install
```

### 2. Configurar variables de entorno
Crea el archivo `.env` a partir de la plantilla:
```bash
cp .env.example .env
```

Edita `.env` y configura tu API Key:
```env
NODE_ENV=development
PORT=3000
HOST=127.0.0.1
LOG_LEVEL=info

# API Key de al menos 16 caracteres para proteger los endpoints
API_KEY=mi_clave_secreta_super_segura_123456

# Directorio donde se guardan las credenciales de WhatsApp
SESSIONS_DIR=./sessions

# Límites de peticiones
RATE_LIMIT_MAX=100
RATE_LIMIT_TIME_WINDOW=1 minute

# Webhook hacia Spring Boot (opcional en Fase 1)
WEBHOOK_URL=
WEBHOOK_SECRET=
```

---

## 4. Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servicio en modo desarrollo con recarga en caliente (`tsx watch`). |
| `npm run build` | Compila el código TypeScript a JavaScript en el directorio `dist/`. |
| `npm run start` | Ejecuta el servidor compilado en producción (`node dist/server.js`). |
| `npm run test` | Ejecuta la suite de pruebas automatizadas con **Vitest** (28 tests). |
| `npm run test:coverage` | Ejecuta las pruebas y genera el informe de cobertura de código. |
| `npm run lint` | Comprueba la calidad del código mediante **ESLint**. |
| `npm run format` | Da formato a todos los archivos mediante **Prettier**. |
| `npm run typecheck` | Ejecuta el compilador de TypeScript para comprobar tipos (`tsc --noEmit`). |

---

## 5. Referencia de la API REST

Todos los endpoints (excepto `/health`) requieren la cabecera:
```http
x-api-key: <tu_api_key_configurada>
```

### 5.1. Health Check
Comprueba el estado del proceso y la API.

- **Método:** `GET`
- **Ruta:** `/health`
- **Autenticación requerida:** No

**Ejemplo de respuesta (`200 OK`):**
```json
{
  "status": "ok",
  "service": "whatsapp-gateway",
  "uptime": 12.345,
  "timestamp": "2026-10-23T23:55:00.000Z"
}
```

---

### 5.2. Iniciar conexión
Inicia el socket de Baileys para la sesión indicada. Si la sesión no tiene credenciales válidas, generará un código QR. Es idempotente ante peticiones concurrentes.

- **Método:** `POST`
- **Ruta:** `/api/v1/whatsapp/sessions/:sessionId/connect`
- **Parámetros de ruta:**
  - `sessionId`: Identificador de la sesión (ej. `tienda-centro-1`). Alfanumérico, guiones y guiones bajos (1 a 64 caracteres).

**Ejemplo `curl`:**
```bash
curl -X POST http://127.0.0.1:3000/api/v1/whatsapp/sessions/tienda-centro-1/connect \
  -H "x-api-key: mi_clave_secreta_super_segura_123456"
```

**Respuesta (`200 OK`):**
```json
{
  "sessionId": "tienda-centro-1",
  "status": "CONNECTING",
  "hasQr": false,
  "qrExpiresAt": null,
  "connectedAt": null,
  "updatedAt": "2026-10-23T23:55:10.000Z",
  "phoneNumber": null,
  "name": null,
  "lastError": null
}
```

**Errores posibles:**
- `400 Bad Request`: `sessionId` con formato inválido.
- `401 Unauthorized`: Cabecera `x-api-key` ausente.
- `403 Forbidden`: `x-api-key` incorrecta.
- `409 Conflict`: La sesión ya está en estado `CONNECTED`.

---

### 5.3. Consultar estado de la sesión
Devuelve el estado de la conexión en tiempo real sin exponer credenciales sensibles.

- **Método:** `GET`
- **Ruta:** `/api/v1/whatsapp/sessions/:sessionId/status`

**Ejemplo `curl`:**
```bash
curl -X GET http://127.0.0.1:3000/api/v1/whatsapp/sessions/tienda-centro-1/status \
  -H "x-api-key: mi_clave_secreta_super_segura_123456"
```

**Respuesta con sesión conectada (`200 OK`):**
```json
{
  "sessionId": "tienda-centro-1",
  "status": "CONNECTED",
  "hasQr": false,
  "qrExpiresAt": null,
  "connectedAt": "2026-10-23T23:56:00.000Z",
  "updatedAt": "2026-10-23T23:56:00.000Z",
  "phoneNumber": "5491122334455",
  "name": "PedidoFlow Tienda Centro",
  "lastError": null
}
```

---

### 5.4. Consultar código QR
Devuelve el payload del código QR y su representación en formato **Data URL base64** (`image/png`), lista para ser renderizada en un tag `<img src="...">` del frontend o mostrada en un visor.

- **Método:** `GET`
- **Ruta:** `/api/v1/whatsapp/sessions/:sessionId/qr`

**Ejemplo `curl`:**
```bash
curl -X GET http://127.0.0.1:3000/api/v1/whatsapp/sessions/tienda-centro-1/qr \
  -H "x-api-key: mi_clave_secreta_super_segura_123456"
```

**Respuesta (`200 OK`):**
```json
{
  "sessionId": "tienda-centro-1",
  "qr": "2@qX7a...==,L2Qv...==,abc...==",
  "qrDataUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
  "expiresAt": "2026-10-23T23:56:15.000Z"
}
```

**Errores posibles:**
- `404 Not Found`: Aún no se ha emitido el QR o la sesión ya está conectada.
- `410 Gone`: El código QR ha expirado y debe solicitarse una nueva conexión o esperar su renovación automática.

---

### 5.5. Desconexión temporal
Cierra la conexión WebSocket activa sin eliminar las credenciales del disco. Permite reanudar la sesión posteriormente sin volver a escanear el QR.

- **Método:** `POST`
- **Ruta:** `/api/v1/whatsapp/sessions/:sessionId/disconnect`

**Ejemplo `curl`:**
```bash
curl -X POST http://127.0.0.1:3000/api/v1/whatsapp/sessions/tienda-centro-1/disconnect \
  -H "x-api-key: mi_clave_secreta_super_segura_123456"
```

**Respuesta (`200 OK`):**
```json
{
  "sessionId": "tienda-centro-1",
  "status": "DISCONNECTED",
  "hasQr": false,
  "qrExpiresAt": null,
  "connectedAt": null,
  "updatedAt": "2026-10-23T23:57:00.000Z",
  "phoneNumber": null,
  "name": null,
  "lastError": null
}
```

---

### 5.6. Cierre de sesión y eliminación de credenciales
Cierra la conexión, envía la petición de desvinculación a WhatsApp (`sock.logout()`) y **elimina permanentemente** las credenciales persistidas en el directorio de la sesión.

- **Método:** `DELETE`
- **Ruta:** `/api/v1/whatsapp/sessions/:sessionId`

**Ejemplo `curl`:**
```bash
curl -X DELETE http://127.0.0.1:3000/api/v1/whatsapp/sessions/tienda-centro-1 \
  -H "x-api-key: mi_clave_secreta_super_segura_123456"
```

**Respuesta (`200 OK`):**
```json
{
  "sessionId": "tienda-centro-1",
  "status": "LOGGED_OUT",
  "hasQr": false,
  "qrExpiresAt": null,
  "connectedAt": null,
  "updatedAt": "2026-10-23T23:58:00.000Z",
  "phoneNumber": null,
  "name": null,
  "lastError": null
}
```

---

## 6. Guía paso a paso para vincular WhatsApp desde tu teléfono

Sigue estos pasos para probar la vinculación real con tu teléfono:

### Paso 1: Iniciar el servidor
En una terminal:
```bash
npm run dev
```
Verás el log confirmando que el servidor escucha en `http://127.0.0.1:3000`.

### Paso 2: Solicitar el inicio de la conexión
En otra terminal, solicita la conexión para tu sesión de prueba (por ejemplo `sesion-demo`):
```bash
curl -X POST http://127.0.0.1:3000/api/v1/whatsapp/sessions/sesion-demo/connect \
  -H "x-api-key: mi_clave_secreta_super_segura_123456"
```

### Paso 3: Obtener el código QR
Consulta el endpoint de QR:
```bash
curl -s -X GET http://127.0.0.1:3000/api/v1/whatsapp/sessions/sesion-demo/qr \
  -H "x-api-key: mi_clave_secreta_super_segura_123456"
```

El JSON contiene el campo `qrDataUrl`. Para visualizarlo fácilmente en tu navegador web:
1. Copia el valor de `qrDataUrl` (comienza con `data:image/png;base64,...`).
2. Pégalo directamente en la barra de direcciones de tu navegador (Chrome, Edge, Firefox) y presiona Enter. Se mostrará la imagen nítida del código QR.

*Alternativa rápida desde PowerShell para guardar y abrir la imagen directamente:*
```powershell
$resp = Invoke-RestMethod -Uri "http://127.0.0.1:3000/api/v1/whatsapp/sessions/sesion-demo/qr" -Headers @{"x-api-key"="mi_clave_secreta_super_segura_123456"}
$base64 = $resp.qrDataUrl.Split(',')[1]
[IO.File]::WriteAllBytes("qr.png", [Convert]::FromBase64String($base64))
Start-Process "qr.png"
```

### Paso 4: Escanear con tu teléfono móvil
1. Abre **WhatsApp** en tu teléfono móvil.
2. Ve a:
   - **Android:** Tres puntos arriba a la derecha (⋮) → **Dispositivos vinculados** → **Vincular un dispositivo**.
   - **iOS:** Configuración (⚙️) → **Dispositivos vinculados** → **Vincular un dispositivo**.
3. Apunta la cámara de tu teléfono al código QR mostrado en pantalla.

### Paso 5: Verificar la conexión exitosa
Consulta el estado de la sesión:
```bash
curl -s -X GET http://127.0.0.1:3000/api/v1/whatsapp/sessions/sesion-demo/status \
  -H "x-api-key: mi_clave_secreta_super_segura_123456"
```
Comprobarás que el estado cambia a `CONNECTED` y se muestran de forma segura el número de teléfono y el nombre de perfil asociado.

Las credenciales quedan guardadas en `./sessions/sesion-demo/`. Si detienes el servicio y lo vuelves a arrancar con `npm run dev`, el gateway detectará las credenciales existentes y restaurará la conexión automáticamente.

---

## 7. Despliegue con Docker

El proyecto incluye un `Dockerfile` multi-stage optimizado:

```bash
# Construir la imagen
docker build -t pedidoflow-whatsapp-gateway:1.0.0 .

# Ejecutar el contenedor con volumen para sesiones
docker run -d \
  -p 3000:3000 \
  --name whatsapp-gateway \
  -e API_KEY=mi_clave_secreta_super_segura_123456 \
  -v $(pwd)/sessions:/app/sessions \
  pedidoflow-whatsapp-gateway:1.0.0
```

---

## 8. Estado del proyecto (Fase 1)

### ✅ Implementado en Fase 1:
- [x] Arquitectura limpia y modular en TypeScript con separación estricta de responsabilidades.
- [x] API REST en Fastify con validación de esquemas Zod en parámetros y variables de entorno.
- [x] Integración de Baileys (`@whiskeysockets/baileys` 6.7.24 LTS).
- [x] Generación de QR en Base64 Data URL para fácil renderizado.
- [x] Máquina de estados completa (`DISCONNECTED`, `CONNECTING`, `QR_REQUIRED`, `CONNECTED`, `RECONNECTING`, `LOGGED_OUT`, `ERROR`).
- [x] Conexión idempotente y prevención de sockets duplicados ante peticiones concurrentes.
- [x] Reintento de reconexión automático con backoff exponencial ante pérdidas de red.
- [x] Detección de cierre de sesión remoto desde el móvil (código 401) con borrado seguro de credenciales.
- [x] Desconexión temporal (mantiene credenciales) y borrado definitivo (logout).
- [x] Persistencia de credenciales con aislamiento por sesión detrás de la interfaz `ISessionRepository`.
- [x] Restauración automática de sesiones al reiniciar el servicio.
- [x] Procesamiento de mensajes entrantes con deduplicación por ID, filtro `fromMe` e interfaz para Webhook hacia Java.
- [x] Medidas de seguridad: autenticación timing-safe con API Key, CORS restringido, rate limiting, sanitización de paths, redacción de secretos en logs Pino.
- [x] Suite de 28 pruebas automatizadas con Vitest (unitarias e integración con mocks de Baileys).
- [x] Configuración de calidad: TypeScript `strict: true`, ESLint 9, Prettier y Dockerfile.

### ⏳ Pendiente para fases posteriores:
- [ ] Implementación de `DatabaseSessionRepository` sobre PostgreSQL / Redis con cifrado en reposo para despliegues multi-pod.
- [ ] Backend principal de negocio en Java + Spring Boot (gestión de catálogos, pedidos y webhook receiver).
- [ ] Frontend web en React + Tailwind CSS para visualizar el QR y gestionar sesiones.
- [ ] Envío de mensajes de respuesta y plantillas interactivas desde el backend Java.
