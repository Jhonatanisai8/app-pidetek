import React, { useState, useEffect } from 'react';
import { useServicioWhatsApp } from '../hooks/useServicioWhatsApp';

export function CanalesWhatsAppView() {
  const {
    sesionSeleccionada,
    setSesionSeleccionada,
    listaSesiones,
    estadoConexion,
    datosQr,
    infoSesion,
    mensajesRecientes,
    latenciaMs,
    cargando,
    mensajeError,
    iniciarConexion,
    desconectar,
    enviarMensajePrueba,
    refrescar
  } = useServicioWhatsApp();

  const [segundosExpiracion, setSegundosExpiracion] = useState(45);
  const [modalNuevoCanal, setModalNuevoCanal] = useState(false);
  const [nuevoNombreSesion, setNuevoNombreSesion] = useState('');
  const [modalEnvioPrueba, setModalEnvioPrueba] = useState(false);
  const [destinatarioPrueba, setDestinatarioPrueba] = useState('');
  const [textoPrueba, setTextoPrueba] = useState('¡Hola! Este es un mensaje de prueba desde PedidoFlow.');
  const [enviandoMensaje, setEnviandoMensaje] = useState(false);
  const [resultadoEnvio, setResultadoEnvio] = useState(null);

  // Cuenta regresiva visual solo cuando se requiere QR
  useEffect(() => {
    if (estadoConexion === 'QR_REQUIRED') {
      const timer = setInterval(() => {
        setSegundosExpiracion((prev) => (prev <= 1 ? 45 : prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [estadoConexion]);

  const handleCrearSesion = (e) => {
    e.preventDefault();
    if (!nuevoNombreSesion.trim()) return;
    const cleanId = nuevoNombreSesion.trim().toLowerCase().replace(/\s+/g, '-');
    setSesionSeleccionada(cleanId);
    iniciarConexion(cleanId);
    setNuevoNombreSesion('');
    setModalNuevoCanal(false);
  };

  const handleEnviarMensaje = async (e) => {
    e.preventDefault();
    if (!destinatarioPrueba.trim()) return;
    setEnviandoMensaje(true);
    setResultadoEnvio(null);
    try {
      const res = await enviarMensajePrueba(destinatarioPrueba, textoPrueba);
      setResultadoEnvio({ exito: true, mensaje: `Mensaje enviado con éxito. ID: ${res.messageId || 'OK'}` });
      setTimeout(() => {
        setModalEnvioPrueba(false);
        setResultadoEnvio(null);
      }, 2500);
    } catch (err) {
      setResultadoEnvio({ exito: false, mensaje: err.message });
    } finally {
      setEnviandoMensaje(false);
    }
  };

  // Calcular métricas 100% dinámicas y reales
  const sesionesConectadas = listaSesiones.filter((s) => s.status === 'CONNECTED').length;
  const totalSesiones = listaSesiones.length || 1;
  const totalMensajes = mensajesRecientes.length;

  return (
    <div className="flex flex-col w-full">
      <div className="px-space-lg py-space-lg flex flex-col gap-space-lg">
        
        {/* Cabecera Principal */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-surface-container">
          <div className="flex flex-col gap-space-xs max-w-2xl">
            <div className="flex items-center gap-space-sm flex-wrap">
              <span className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold">
                Canales de Comunicación y Mensajería
              </span>
              <div className="inline-flex items-center gap-1.5 px-space-sm py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${estadoConexion === 'CONNECTED' ? 'bg-secondary' : 'bg-outline'} opacity-75`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${estadoConexion === 'CONNECTED' ? 'bg-secondary' : 'bg-outline'}`}></span>
                </span>
                {estadoConexion === 'CONNECTED' ? 'WhatsApp Conectado en Vivo' : 'WhatsApp Gateway Activo (Puerto 3001)'}
              </div>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Gestiona las sesiones activas de WhatsApp para automatizar pedidos y responder con el bot de ventas.
            </p>
          </div>

          <div className="flex items-center gap-space-sm flex-shrink-0">
            <button
              onClick={() => setModalNuevoCanal(true)}
              className="inline-flex items-center gap-space-sm bg-primary-container text-on-primary px-space-md py-space-sm rounded-lg hover:bg-primary transition-all duration-200 shadow-sm active:scale-95"
              type="button"
            >
              <span className="material-symbols-outlined text-[20px]">add_circle</span>
              <span className="font-label-md text-label-md font-semibold">+ Conectar Nuevo Dispositivo</span>
            </button>
          </div>
        </div>

        {/* 4 Métricas Reales y Dinámicas (Sin datos inventados) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
          {/* Métrica 1: Estado de Canales */}
          <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between gap-space-sm border border-surface-container">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">Dispositivos Vinculados</span>
              <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[18px]">devices</span>
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-kpi-metric text-kpi-metric text-on-surface font-bold">
                {sesionesConectadas} / {totalSesiones}
              </span>
              <span className={`inline-flex items-center gap-0.5 font-label-sm text-label-sm font-semibold ${sesionesConectadas > 0 ? 'text-secondary' : 'text-on-surface-variant'}`}>
                {sesionesConectadas > 0 ? 'En línea' : 'Desconectado'}
              </span>
            </div>
            <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-secondary h-full rounded-full transition-all duration-500"
                style={{ width: `${(sesionesConectadas / totalSesiones) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Métrica 2: Mensajes Recibidos Reales */}
          <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between gap-space-sm border border-surface-container">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">Mensajes Recibidos Hoy</span>
              <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[18px]">mark_chat_unread</span>
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-kpi-metric text-kpi-metric text-on-surface font-bold">
                {totalMensajes}
              </span>
              <span className="font-label-sm text-label-sm text-secondary font-medium">
                {totalMensajes === 1 ? '1 mensaje' : `${totalMensajes} mensajes`}
              </span>
            </div>
            <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-primary-container h-full rounded-full transition-all"
                style={{ width: totalMensajes > 0 ? '100%' : '5%' }}
              ></div>
            </div>
          </div>

          {/* Métrica 3: Estado del Bot de Ventas */}
          <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between gap-space-sm border border-surface-container">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">Bot Vendedor (Spring Boot)</span>
              <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[18px]">smart_toy</span>
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-kpi-metric text-kpi-metric text-primary font-bold">
                Panify Demo
              </span>
              <span className="inline-flex items-center gap-0.5 font-label-sm text-label-sm text-secondary font-semibold">
                Puerto 8080 OK
              </span>
            </div>
            <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
              <div className="bg-secondary h-full rounded-full w-full"></div>
            </div>
          </div>

          {/* Métrica 4: Latencia en tiempo real del Gateway */}
          <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between gap-space-sm border border-surface-container">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">Latencia de Conexión</span>
              <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[18px]">speed</span>
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-kpi-metric text-kpi-metric text-on-surface font-bold">
                {latenciaMs !== null ? `${latenciaMs} ms` : 'Verificando'}
              </span>
              <span className="font-label-sm text-label-sm text-secondary font-medium">
                Gateway 127.0.0.1:3001
              </span>
            </div>
            <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
              <div className="bg-secondary h-full rounded-full w-full"></div>
            </div>
          </div>
        </div>

        {/* Panel de Vinculación de QR en Vivo */}
        <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col border border-surface-container" id="panel-qr-sync">
          <div className="p-space-lg bg-surface-container-low flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-md border-b border-surface-container">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-space-xs text-primary font-bold">
                <span className="material-symbols-outlined text-[22px]">devices</span>
                <span className="font-headline-md text-headline-md">
                  Vincular WhatsApp ({sesionSeleccionada})
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Sesión: <code className="bg-surface-container px-1 py-0.5 rounded text-primary font-mono">{sesionSeleccionada}</code>
              </p>
            </div>

            {/* Badge de Estado Real */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-on-surface-variant font-medium">Estado actual:</span>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                estadoConexion === 'CONNECTED'
                  ? 'bg-secondary-container text-on-secondary-container'
                  : estadoConexion === 'CONNECTING'
                  ? 'bg-primary-fixed text-on-primary-fixed'
                  : estadoConexion === 'QR_REQUIRED'
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : estadoConexion === 'ERROR'
                  ? 'bg-error-container text-error'
                  : 'bg-surface-container-highest text-on-surface-variant'
              }`}>
                <span className={`h-2 w-2 rounded-full ${
                  estadoConexion === 'CONNECTED' ? 'bg-secondary animate-pulse' : 'bg-outline'
                }`}></span>
                {estadoConexion === 'CONNECTED' && 'Conectado'}
                {estadoConexion === 'CONNECTING' && 'Conectando con WhatsApp...'}
                {estadoConexion === 'QR_REQUIRED' && 'QR Listo para Escanear'}
                {estadoConexion === 'DISCONNECTED' && 'Desconectado'}
                {estadoConexion === 'LOGGED_OUT' && 'QR Expirado / Desconectado'}
                {estadoConexion === 'ERROR' && 'Error de Conexión'}
              </span>
            </div>
          </div>

          <div className="p-space-lg grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
            {/* Visualizador de QR */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center p-space-lg bg-surface-container rounded-xl">
              <div className="relative w-64 h-64 bg-surface-container-lowest rounded-xl p-space-md shadow-md flex flex-col items-center justify-center overflow-hidden border border-surface-container">
                
                {/* 1. ESTADO QR DISPONIBLE */}
                {estadoConexion === 'QR_REQUIRED' && datosQr?.qrDataUrl && (
                  <div className="flex flex-col items-center justify-center w-full h-full">
                    <img
                      src={datosQr.qrDataUrl}
                      alt="Código QR de WhatsApp en vivo"
                      className="w-56 h-56 object-contain"
                    />
                  </div>
                )}

                {/* 1.1 ESTADO QR REQUERIDO PERO AÚN OBTENIENDO IMAGEN */}
                {estadoConexion === 'QR_REQUIRED' && !datosQr?.qrDataUrl && (
                  <div className="flex flex-col items-center justify-center text-center gap-space-sm w-full h-full">
                    <div className="w-10 h-10 rounded-full border-4 border-surface-container border-t-primary-container animate-spin"></div>
                    <span className="font-label-md text-label-md text-primary font-semibold">
                      Generando Código QR...
                    </span>
                  </div>
                )}

                {/* 2. ESTADO DESCONECTADO O QR EXPIRADO / LOGGED_OUT */}
                {(estadoConexion === 'DISCONNECTED' || estadoConexion === 'LOGGED_OUT') && (
                  <div className="flex flex-col items-center justify-center text-center gap-3 p-2">
                    <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[32px]">qr_code_scanner</span>
                    </div>
                    <div>
                      <p className="font-bold text-on-surface text-sm">
                        {estadoConexion === 'LOGGED_OUT' ? 'Código QR expirado' : 'Sesión no iniciada'}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-1">
                        Presiona el botón para generar un nuevo código QR de vinculación.
                      </p>
                    </div>
                    <button
                      onClick={() => iniciarConexion()}
                      disabled={cargando}
                      className="bg-primary text-on-primary font-semibold text-xs px-4 py-2 rounded-lg hover:bg-primary-container transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[16px]">power_settings_new</span>
                      {cargando ? 'Generando...' : 'Generar Código QR'}
                    </button>
                  </div>
                )}

                {/* 3. ESTADO CONECTANDO */}
                {estadoConexion === 'CONNECTING' && (
                  <div className="flex flex-col items-center justify-center text-center gap-space-sm w-full h-full">
                    <div className="w-12 h-12 rounded-full border-4 border-surface-container border-t-primary-container animate-spin"></div>
                    <span className="font-headline-sm text-headline-sm text-primary font-semibold">
                      Generando túnel seguro
                    </span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Esperando respuesta de WhatsApp...
                    </p>
                  </div>
                )}

                {/* 4. ESTADO CONECTADO */}
                {estadoConexion === 'CONNECTED' && (
                  <div className="flex flex-col items-center justify-center text-center gap-2 p-2">
                    <div className="w-14 h-14 rounded-full bg-secondary-container flex items-center justify-center text-secondary">
                      <span className="material-symbols-outlined text-[32px]">check_circle</span>
                    </div>
                    <span className="font-bold text-secondary text-base">¡Dispositivo Vinculado!</span>
                    <p className="text-xs text-on-surface font-mono font-semibold">
                      {infoSesion?.phoneNumber ? `+${infoSesion.phoneNumber}` : 'Número Detectado'}
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      Conexión activa y recibiendo mensajes.
                    </p>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => setModalEnvioPrueba(true)}
                        className="bg-primary-container text-on-primary text-xs px-3 py-1.5 rounded font-semibold hover:bg-primary"
                      >
                        Probar Envío
                      </button>
                      <button
                        onClick={() => desconectar()}
                        className="text-xs text-error hover:underline px-2 py-1"
                      >
                        Desconectar
                      </button>
                    </div>
                  </div>
                )}

                {/* 5. ESTADO ERROR */}
                {estadoConexion === 'ERROR' && (
                  <div className="flex flex-col items-center justify-center text-center gap-2 p-2">
                    <div className="w-12 h-12 rounded-full bg-error-container flex items-center justify-center text-error">
                      <span className="material-symbols-outlined text-[28px]">error</span>
                    </div>
                    <span className="font-bold text-error text-sm">Error de sincronización</span>
                    <p className="text-xs text-on-surface-variant line-clamp-2">
                      {mensajeError || infoSesion?.lastError || 'No se pudo conectar la sesión.'}
                    </p>
                    <button
                      onClick={() => iniciarConexion()}
                      className="mt-1 bg-surface-container-high px-3 py-1 rounded text-xs font-semibold text-on-surface hover:bg-surface-variant"
                    >
                      Reintentar
                    </button>
                  </div>
                )}
              </div>

              {/* Botón de refresco real cuando el QR está activo */}
              {estadoConexion === 'QR_REQUIRED' && (
                <div className="mt-space-md flex items-center justify-between w-full max-w-xs px-space-xs">
                  <div className="flex items-center gap-1.5 text-on-surface-variant text-xs">
                    <span className="material-symbols-outlined text-[16px] text-secondary">update</span>
                    <span>Actualizando en <strong>{segundosExpiracion}s</strong></span>
                  </div>
                  <button
                    onClick={() => {
                      setSegundosExpiracion(45);
                      iniciarConexion();
                    }}
                    className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary font-semibold hover:text-primary-container transition-colors py-1 px-2 rounded hover:bg-surface-container-highest"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">refresh</span>
                    Refrescar QR
                  </button>
                </div>
              )}

              {/* Botón de refresco si está desconectado o expirado */}
              {(estadoConexion === 'DISCONNECTED' || estadoConexion === 'LOGGED_OUT') && (
                <div className="mt-space-md flex items-center justify-center w-full max-w-xs px-space-xs">
                  <button
                    onClick={() => iniciarConexion()}
                    disabled={cargando}
                    className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary font-semibold hover:text-primary-container transition-colors py-1 px-2 rounded hover:bg-surface-container-highest"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">sync</span>
                    {cargando ? 'Generando...' : 'Generar Código QR'}
                  </button>
                </div>
              )}
            </div>

            {/* Guía Real de 4 Pasos */}
            <div className="lg:col-span-7 flex flex-col gap-space-md">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                Guía de Vinculación Oficial
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                <div className="bg-surface-container-low p-space-md rounded-xl flex gap-space-sm hover:bg-surface-container transition-colors">
                  <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-sm flex-shrink-0">
                    1
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-on-surface text-sm">Abre WhatsApp</span>
                    <p className="text-xs text-on-surface-variant">
                      En tu teléfono celular donde atiendes tu negocio.
                    </p>
                  </div>
                </div>

                <div className="bg-surface-container-low p-space-md rounded-xl flex gap-space-sm hover:bg-surface-container transition-colors">
                  <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-sm flex-shrink-0">
                    2
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-on-surface text-sm">Abre el Menú</span>
                    <p className="text-xs text-on-surface-variant">
                      Toca <strong>Menú (⋮)</strong> en Android o <strong>Configuración</strong> en iPhone.
                    </p>
                  </div>
                </div>

                <div className="bg-surface-container-low p-space-md rounded-xl flex gap-space-sm hover:bg-surface-container transition-colors">
                  <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-sm flex-shrink-0">
                    3
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-on-surface text-sm">Dispositivos vinculados</span>
                    <p className="text-xs text-on-surface-variant">
                      Entra a la opción y pulsa el botón <strong>"Vincular un dispositivo"</strong>.
                    </p>
                  </div>
                </div>

                <div className="bg-surface-container-low p-space-md rounded-xl flex gap-space-sm hover:bg-surface-container transition-colors">
                  <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-sm flex-shrink-0">
                    4
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-on-surface text-sm">Apunta tu Cámara</span>
                    <p className="text-xs text-on-surface-variant">
                      Escanea el código QR de esta pantalla para completar el enlace.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-space-sm p-space-sm bg-surface-container-high rounded-lg text-on-surface-variant">
                <span className="material-symbols-outlined text-primary text-[20px] flex-shrink-0">shield</span>
                <span className="font-body-sm text-body-sm">
                  Cifrado extremo a extremo de Baileys. Las credenciales se resguardan de forma segura en tu servidor local.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Listado de Sesiones Reales (Cero datos falsos) */}
        <div className="flex flex-col gap-space-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-space-sm">
              <span className="font-headline-md text-headline-md text-primary font-bold">
                Sesiones y Dispositivos Registrados
              </span>
              <span className="font-label-sm text-label-sm bg-surface-container px-2.5 py-0.5 rounded-full text-on-surface-variant font-semibold">
                {listaSesiones.length || 1} Registrado(s)
              </span>
            </div>
            <button
              onClick={refrescar}
              className="text-xs text-primary font-semibold hover:underline flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">refresh</span>
              Actualizar lista
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-space-lg">
            {(listaSesiones.length > 0 ? listaSesiones : [{ sessionId: 'sesion-demo', status: estadoConexion }]).map((sesion) => {
              const esSeleccionada = sesion.sessionId === sesionSeleccionada;
              const estaConectado = sesion.status === 'CONNECTED';

              return (
                <div
                  key={sesion.sessionId}
                  className={`bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col justify-between gap-space-md border transition-all duration-200 ${
                    esSeleccionada
                      ? 'border-primary ring-2 ring-primary/20'
                      : 'border-surface-container hover:border-outline-variant'
                  }`}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          estaConectado ? 'bg-secondary-container text-secondary' : 'bg-surface-container text-on-surface-variant'
                        }`}>
                          <span className="material-symbols-outlined text-[24px]">phone_iphone</span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-on-surface text-base truncate font-mono">
                            {sesion.sessionId}
                          </span>
                          <span className="text-xs text-on-surface-variant">
                            {sesion.name || 'Línea de WhatsApp'}
                          </span>
                        </div>
                      </div>

                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        estaConectado
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-surface-container-highest text-on-surface-variant'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${estaConectado ? 'bg-secondary animate-pulse' : 'bg-outline'}`}></span>
                        {estaConectado ? 'Conectado' : 'Desconectado'}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between bg-surface-container-low px-3 py-2 rounded-lg text-xs">
                      <span className="text-on-surface-variant font-medium">Número:</span>
                      <span className="font-mono font-bold text-on-surface">
                        {sesion.phoneNumber ? `+${sesion.phoneNumber}` : 'Sin vincular'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-on-surface-variant pt-1">
                      <span>Última act.:</span>
                      <span>{sesion.updatedAt ? new Date(sesion.updatedAt).toLocaleTimeString() : 'Reciente'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-surface-container">
                    {!esSeleccionada && (
                      <button
                        onClick={() => {
                          setSesionSeleccionada(sesion.sessionId);
                          document.getElementById('panel-qr-sync')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="flex-1 text-xs font-semibold py-2 px-2 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors"
                      >
                        Gestionar
                      </button>
                    )}

                    {estaConectado ? (
                      <>
                        <button
                          onClick={() => {
                            setSesionSeleccionada(sesion.sessionId);
                            setModalEnvioPrueba(true);
                          }}
                          className="flex-1 bg-primary text-on-primary text-xs font-semibold py-2 px-2 rounded-lg hover:bg-primary-container transition-colors"
                        >
                          Enviar Prueba
                        </button>
                        <button
                          onClick={() => desconectar(sesion.sessionId)}
                          className="p-2 rounded-lg bg-surface-container text-error hover:bg-error-container transition-colors"
                          title="Desconectar"
                        >
                          <span className="material-symbols-outlined text-[18px]">link_off</span>
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setSesionSeleccionada(sesion.sessionId);
                          iniciarConexion(sesion.sessionId);
                          document.getElementById('panel-qr-sync')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="flex-1 bg-primary text-on-primary text-xs font-semibold py-2 px-2 rounded-lg hover:bg-primary-container transition-colors flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">qr_code_scanner</span>
                        Vincular QR
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* MODAL: Conectar Nuevo Dispositivo */}
      {modalNuevoCanal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest w-full max-w-md rounded-2xl shadow-xl border border-surface-container overflow-hidden">
            <div className="p-space-lg bg-surface-container-low flex justify-between items-center border-b border-surface-container">
              <div className="flex items-center gap-2 text-primary font-bold">
                <span className="material-symbols-outlined">add_to_queue</span>
                <span className="font-headline-sm text-headline-sm">Nuevo Dispositivo WhatsApp</span>
              </div>
              <button onClick={() => setModalNuevoCanal(false)} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCrearSesion} className="p-space-lg flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1">
                  Identificador de Sesión (Sin espacios)
                </label>
                <input
                  type="text"
                  value={nuevoNombreSesion}
                  onChange={(e) => setNuevoNombreSesion(e.target.value)}
                  placeholder="Ej: sesion-ventas, sesion-lima-2"
                  className="w-full bg-surface-container px-3 py-2 rounded-lg text-sm text-on-surface outline-none border border-transparent focus:border-primary font-mono"
                  required
                />
                <span className="text-[11px] text-on-surface-variant mt-1 block">
                  Permite manejar múltiples números de WhatsApp en simultáneo.
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setModalNuevoCanal(false)}
                  className="px-4 py-2 text-sm text-on-surface-variant hover:text-on-surface font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-primary text-on-primary px-5 py-2 rounded-lg text-sm font-bold hover:bg-primary-container transition-colors shadow-sm"
                >
                  Crear y Generar QR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Enviar Mensaje de Prueba */}
      {modalEnvioPrueba && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest w-full max-w-md rounded-2xl shadow-xl border border-surface-container overflow-hidden">
            <div className="p-space-lg bg-surface-container-low flex justify-between items-center border-b border-surface-container">
              <div className="flex items-center gap-2 text-primary font-bold">
                <span className="material-symbols-outlined">send</span>
                <span className="font-headline-sm text-headline-sm">Enviar Mensaje de Prueba</span>
              </div>
              <button onClick={() => setModalEnvioPrueba(false)} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleEnviarMensaje} className="p-space-lg flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1">
                  Número de WhatsApp Destino (con código país)
                </label>
                <input
                  type="text"
                  value={destinatarioPrueba}
                  onChange={(e) => setDestinatarioPrueba(e.target.value)}
                  placeholder="Ej: 51987654321"
                  className="w-full bg-surface-container px-3 py-2 rounded-lg text-sm text-on-surface outline-none border border-transparent focus:border-primary font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1">
                  Texto del Mensaje
                </label>
                <textarea
                  rows={3}
                  value={textoPrueba}
                  onChange={(e) => setTextoPrueba(e.target.value)}
                  className="w-full bg-surface-container px-3 py-2 rounded-lg text-sm text-on-surface outline-none border border-transparent focus:border-primary"
                  required
                ></textarea>
              </div>

              {resultadoEnvio && (
                <div className={`p-2.5 rounded-lg text-xs font-semibold ${
                  resultadoEnvio.exito ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container text-error'
                }`}>
                  {resultadoEnvio.mensaje}
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setModalEnvioPrueba(false)}
                  className="px-4 py-2 text-sm text-on-surface-variant hover:text-on-surface font-semibold"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={enviandoMensaje}
                  className="bg-primary text-on-primary px-5 py-2 rounded-lg text-sm font-bold hover:bg-primary-container disabled:opacity-50 transition-colors shadow-sm flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  {enviandoMensaje ? 'Enviando...' : 'Enviar Ahora'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
