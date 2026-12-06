import React, { useState, useEffect } from 'react';

const URL_CONFIG = 'http://localhost:8080/api/v1/configuracion';

export function ConfiguracionBotView() {
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState(null);
  const [formulario, setFormulario] = useState({
    nombreNegocio: '',
    rubro: '',
    direccion: '',
    horarioAtencion: '',
    mediosPago: '',
    costoDelivery: '',
    instruccionesBot: '',
    palabrasGancho: ''
  });

  useEffect(() => {
    fetch(URL_CONFIG)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setFormulario({
            nombreNegocio: data.nombreNegocio || '',
            rubro: data.rubro || '',
            direccion: data.direccion || '',
            horarioAtencion: data.horarioAtencion || '',
            mediosPago: data.mediosPago || '',
            costoDelivery: data.costoDelivery || '',
            instruccionesBot: data.instruccionesBot || '',
            palabrasGancho: data.palabrasGancho || ''
          });
        }
      })
      .finally(() => setCargando(false));
  }, []);

  const manejarGuardar = async (e) => {
    e.preventDefault();
    setMensajeExito(null);
    try {
      setGuardando(true);
      const res = await fetch(URL_CONFIG, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formulario)
      });
      if (!res.ok) throw new Error('No se pudo guardar la configuración.');
      setMensajeExito('Configuración guardada. El Bot IA ya está usando estos datos en vivo.');
    } catch (err) {
      alert(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="px-space-lg py-space-lg flex flex-col gap-space-lg max-w-4xl mx-auto">
      <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-surface-container flex items-center justify-between gap-4">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-[28px]">smart_toy</span>
            Configuración del Negocio & Bot IA
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Adapta Vende-Bot a cualquier rubro (Pollería, Tienda de Ropa, Farmacia, etc.) sin tocar código.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        {cargando ? (
          <div className="p-12 flex justify-center">
            <span className="material-symbols-outlined text-[32px] animate-spin text-primary">progress_activity</span>
          </div>
        ) : (
          <form onSubmit={manejarGuardar} className="p-6 flex flex-col gap-4">
            {mensajeExito && (
              <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                {mensajeExito}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Nombre del Negocio *</label>
                <input
                  type="text"
                  required
                  value={formulario.nombreNegocio}
                  onChange={(e) => setFormulario({ ...formulario, nombreNegocio: e.target.value })}
                  placeholder="Ej: Pollería El Brasero"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Rubro *</label>
                <input
                  type="text"
                  required
                  value={formulario.rubro}
                  onChange={(e) => setFormulario({ ...formulario, rubro: e.target.value })}
                  placeholder="Ej: Pollería / Restaurante"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Dirección del Local</label>
                <input
                  type="text"
                  value={formulario.direccion}
                  onChange={(e) => setFormulario({ ...formulario, direccion: e.target.value })}
                  placeholder="Ej: Av. Universitaria 1234, Los Olivos"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Horario de Atención</label>
                <input
                  type="text"
                  value={formulario.horarioAtencion}
                  onChange={(e) => setFormulario({ ...formulario, horarioAtencion: e.target.value })}
                  placeholder="Ej: Lun a Dom 12:00 pm - 11:00 pm"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Medios de Pago</label>
                <input
                  type="text"
                  value={formulario.mediosPago}
                  onChange={(e) => setFormulario({ ...formulario, mediosPago: e.target.value })}
                  placeholder="Ej: Yape 999888777, Plin, Efectivo, POS"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Delivery / Envíos</label>
                <input
                  type="text"
                  value={formulario.costoDelivery}
                  onChange={(e) => setFormulario({ ...formulario, costoDelivery: e.target.value })}
                  placeholder="Ej: Delivery gratis en zona, S/ 5 otros distritos"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Palabras Gancho (separadas por coma)
              </label>
              <input
                type="text"
                value={formulario.palabrasGancho}
                onChange={(e) => setFormulario({ ...formulario, palabrasGancho: e.target.value })}
                placeholder="Ej: pollo, brasa, combo, carta, menu, precio, delivery, informacion"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Instrucciones Especiales para el Bot IA
              </label>
              <textarea
                rows="3"
                value={formulario.instruccionesBot}
                onChange={(e) => setFormulario({ ...formulario, instruccionesBot: e.target.value })}
                placeholder="Ej: Pregunta siempre si desea parte pecho o pierna, qué cremas lleva (ají, mayonesa) y su dirección exacta."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary resize-none"
              />
            </div>

            <div className="pt-3 flex justify-end border-t border-slate-100">
              <button
                type="submit"
                disabled={guardando}
                className="bg-[#87FF65] text-[#2A2B2E] border border-[#87FF65] font-bold px-5 py-2.5 rounded-xl hover:bg-[#ACEB98] transition-colors inline-flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[19px]">save</span>
                {guardando ? 'Guardando...' : 'Guardar Configuración'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
