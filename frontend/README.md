# CARLINFRAGANCE - Haute Parfumerie (React + Tailwind CSS)

Migración completa y modular de la demo de lujo **CARLINFRAGANCE** a **React 19**, **Vite** y **Tailwind CSS**, implementando el sistema de diseño **Nocturnal Atelier**.

---

## 💎 Sistema de Diseño "Nocturnal Atelier"

- **Estética Monolítica Nocturna:** Fondo obsidiana (`#131313`, `#121212`, `#1C1C1C`) con acentos en oro envejecido champagne (`#C6A875`, `#e2c28d`) y texto en marfil pergamino (`#e5e2e1`, `#F7F3EC`).
- **Tipografía Editorial de Alto Contraste:**
  - Títulos y manifiestos en **Bodoni Moda**.
  - Especificaciones técnicas, notas olfativas y navegación en **Geist**.
  - Numerales tabulares y precios peruanos (`S/. 480.00`).
- **Geometría Absoluta (Razor Sharp):** `border-radius: 0px` en toda la interfaz (botones, tarjetas, inputs, badges y modales), emulando los cortes limpios de los frascos de cristal italiano.

---

## 🏛️ Vistas & Páginas Implementadas

1. **Inicio (`HomeView.jsx`):**
   - Hero editorial con fotografía cinematográfica y gradientes duales.
   - Curaduría por género (*Hombre*, *Mujer*, *Unisex*).
   - Los Favoritos De Nuestra Casa (Best Sellers con valoración e interacción).
   - Cartografía Aromática (Exploración interactiva por familias olfativas).
   - **Asesor Olfativo Virtual:** Test sensorial de 4 preguntas con recomendación dinámica en tiempo real y enlace directo al flacon recomendado.
   - Beneficios, testimonios de clientes verificados en Perú y newsletter *Le Cercle Privé*.

2. **Catálogo de Perfumes (`CatalogView.jsx`):**
   - Barra de utilidades con buscador en vivo, badges de género y ordenamiento dinámico (relevancia, precio asc/desc, mejor calificados).
   - **Filtros Multifacéticos en Sidebar:** Familia olfativa, concentración (EDP, Parfum, Extrait), casas de prestigio (Dior, Chanel, Creed, YSL, etc.), slider de rango de precio y disponibilidad en stock.
   - Paginación arquitectónica y botón de restablecer filtros.

3. **Detalle de Producto (`ProductDetailView.jsx`):**
   - Galería interactiva con selector de miniaturas y marcas de agua de procedencia.
   - Selector de volúmenes (60ml, 100ml, 200ml) con cálculo dinámico de precio y stock en tiempo real.
   - **Pirámide Olfativa Arquitectónica:** Desglose en 3 niveles (*Salida*, *Corazón* y *Fondo*) con descripción sensorial.
   - Pestañas editoriales: *Descripción & Historia*, *Modo de Uso y Fijación*, *Envíos y Devoluciones en Perú*, y *Opiniones de Clientes Verificadas*.
   - Carrusel de fragancias complementarias.

4. **Bolsa de Compras (`CartView.jsx`):**
   - **Barra de Progreso de Envío Gratuito:** Cálculo dinámico del monto faltante para alcanzar los S/. 500 de meta.
   - Controles de cantidad (+/-), retiro de ítems y subtotal por producto.
   - Opción de **Empaque para Regalo de Lujo (+S/. 15.00)** con tarjeta personalizada caligrafiada a mano.
   - Sistema de cupones interactivo: `CARLIN10` (10% de descuento) y `LUXURY50` (S/. 50 de descuento).
   - Resumen financiero con IGV y cross-selling de rituales complementarios (atomizadores, emulsiones y discovery sets).

5. **Checkout Optimizado Perú (`CheckoutView.jsx`):**
   - Datos personales con validación de documentos peruanos (DNI, Carnet de Extranjería, RUC) y WhatsApp.
   - Opciones de entrega: **Envío a Domicilio** (Lima Express 24h y Provincias con Olva Courier) o **Retiro en Boutique San Isidro**.
   - **Pasarelas de Pago Locales:**
     - **Yape / Plin:** Con QR interactivo, número oficial (`987 654 321`) y registro de código de operación.
     - **Tarjetas de Crédito / Débito:** Visa, Mastercard, American Express.
     - **Transferencia Bancaria Directa:** BCP, BBVA e Interbank con copia de CCI.
   - Comprobantes de pago electrónicos: **Boleta de Venta** o **Factura** con RUC y Razón Social.
   - Pantalla de confirmación con generación de número de orden y enlace directo a WhatsApp para atención del Concierge.

6. **Nosotros & Atelier Privé (`AboutView.jsx`):**
   - Filosofía de la marca, compromiso de autenticidad con batch codes verificables y centro de preguntas frecuentes (FAQs).

---

## 🚀 Cómo Ejecutar el Proyecto

```bash
# 1. Instalar dependencias (ya configuradas)
npm install

# 2. Iniciar servidor de desarrollo en http://localhost:3000
npm run dev

# 3. Compilar para producción
npm run build
```

---

## 🛠️ Tecnologías

- **React 19**
- **Vite**
- **Tailwind CSS 3.4**
- **Google Fonts (Bodoni Moda & Geist)**
- **Material Symbols Outlined**
