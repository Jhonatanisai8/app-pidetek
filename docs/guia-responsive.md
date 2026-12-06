# Guía y Reglas de Diseño Responsive (Vende-Bot)

Todas las vistas, modales y componentes del frontend deben ser **100% responsive** (móvil, tablet y escritorio).

---

## 1. Breakpoints Estándar (Tailwind CSS)
- **Móvil (`default`):** `< 768px` — 1 columna, sin padding lateral fijo del sidebar (`pl-0`), menú lateral oculto tipo *drawer*.
- **Tablet (`md:`):** `>= 768px` — Grids de 2 columnas, sidebar visible o colapsable (`md:pl-64` / `md:left-64`).
- **Escritorio (`lg:` / `xl:`):** `>= 1024px` — Grids de 3-4 columnas y tablas completas.

---

## 2. Reglas Obligatorias por Componente

1. **Layout Principal (`App.jsx`, `BarraLateral.jsx`, `EncabezadoSuperior.jsx`):**
   - El offset del contenido y header debe usar `md:pl-64` y `md:left-64` cuando el menú está visible, nunca `pl-64` fijo en móvil.
   - En móvil, al abrir el menú lateral debe mostrarse un *backdrop* oscuro para cerrarlo al tocar fuera.
2. **Tablas:**
   - Toda `<table>` debe ir envuelta en `<div className="overflow-x-auto">` para permitir scroll horizontal limpio en pantallas pequeñas sin romper el ancho de la página.
3. **Encabezados de Vista:**
   - Usar `flex-col md:flex-row md:items-center justify-between gap-space-md` para que los botones de acción pasen debajo del título en móvil.
4. **Formularios y Modales:**
   - Usar `p-4` en el contenedor del modal y `grid-cols-1 sm:grid-cols-2` o `md:grid-cols-4` para que los campos se apilen en móvil.
5. **Bandeja de Entrada y Kanban:**
   - En móvil, evitar anchos fijos que desborden la pantalla; usar `w-full md:w-80` o `overflow-x-auto` según corresponda.
