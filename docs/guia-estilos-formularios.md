# Guía de Estilos para Formularios y Modales (PedidoFlow)

Usa esta referencia de estilos Tailwind CSS para mantener un diseño limpio, moderno y consistente en todos los formularios y modales del frontend.

---

## 1. Contenedor del Modal

```jsx
<div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
  <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-2xl overflow-hidden flex flex-col">
    {/* Header + Form */}
  </div>
</div>
```

---

## 2. Cabecera del Modal

```jsx
<div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between">
  <div className="flex items-center gap-3">
    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
      <span className="material-symbols-outlined text-[22px]">inventory_2</span>
    </div>
    <div>
      <h2 className="text-base font-bold text-slate-900 leading-tight">
        Título del Modal
      </h2>
      <p className="text-xs text-slate-500">
        Subtítulo breve describiendo la acción.
      </p>
    </div>
  </div>
  <button
    type="button"
    className="p-2 rounded-lg hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
  >
    <span className="material-symbols-outlined text-[20px]">close</span>
  </button>
</div>
```

---

## 3. Campos de Entrada (Inputs y Textarea)

### Label + Input estándar
```jsx
<div className="flex flex-col gap-1.5">
  <label className="text-xs font-semibold text-slate-700">
    Nombre del Campo <span className="text-red-500">*</span>
  </label>
  <input
    type="text"
    placeholder="Ej: Valor de ejemplo"
    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
  />
</div>
```

### Input con prefijo (ej. `S/` para moneda)
```jsx
<div className="relative">
  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
    S/
  </span>
  <input
    type="number"
    step="0.01"
    placeholder="0.00"
    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-mono font-semibold text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
  />
</div>
```

### Textarea
```jsx
<textarea
  rows="2"
  placeholder="Detalles adicionales..."
  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all resize-none"
/>
```

---

## 4. Carga de Imagen / Archivo (Dropzone compacto)

```jsx
<div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-dashed border-slate-300">
  <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center overflow-hidden flex-shrink-0 relative">
    {/* <img> o icono placeholder */}
    <span className="material-symbols-outlined text-slate-300 text-[28px]">add_a_photo</span>
  </div>
  <div className="flex flex-col gap-1.5 min-w-0">
    <button
      type="button"
      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 shadow-2xs text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition-all inline-flex items-center gap-1.5 cursor-pointer"
    >
      <span className="material-symbols-outlined text-[15px] text-primary">upload</span>
      Subir foto
    </button>
    <span className="text-[11px] text-slate-400 truncate">JPG, PNG o WEBP</span>
  </div>
</div>
```

---

## 5. Switch de Estado (Toggle)

```jsx
<label className="flex items-center gap-2.5 cursor-pointer select-none">
  <div className="relative inline-flex items-center">
    <input type="checkbox" className="sr-only peer" />
    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
  </div>
  <span className="text-sm text-slate-700 font-medium">
    Disponible para venta
  </span>
</label>
```

---

## 6. Pie de Formulario (Botones de Acción)

```jsx
<div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
  {/* Switch u opción secundaria a la izquierda */}
  <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
    <button
      type="button"
      className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
    >
      Cancelar
    </button>
    <button
      type="submit"
      className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 shadow-sm transition-all inline-flex items-center gap-2 cursor-pointer"
    >
      <span className="material-symbols-outlined text-[18px]">check_circle</span>
      Guardar
    </button>
  </div>
</div>
```
