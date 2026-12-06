import { useState, useEffect, useCallback, useRef } from 'react';

const URL_GATEWAY = 'http://127.0.0.1:3001';
const URL_BACKEND = 'http://localhost:8080';
const CLAVE_API = 'dev_secret_api_key_pedidoflow_12345';

export function useServicioWhatsApp() {
  const [sesionSeleccionada, setSesionSeleccionada] = useState('sesion-demo');
  const [listaSesiones, setListaSesiones] = useState([]);
  const [estadoConexion, setEstadoConexion] = useState('CONNECTING'); // DISCONNECTED | CONNECTING | QR_REQUIRED | CONNECTED | LOGGED_OUT | ERROR
  const [datosQr, setDatosQr] = useState(null);
  const [infoSesion, setInfoSesion] = useState(null);
  const [mensajesRecientes, setMensajesRecientes] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [mensajeError, setMensajeError] = useState(null);
  const [latenciaMs, setLatenciaMs] = useState(null);
  const haIntentadoAutoConectar = useRef(false);

  const consultarQr = useCallback(async (sessionId) => {
    try {
      const resp = await fetch(`${URL_GATEWAY}/api/v1/whatsapp/sessions/${sessionId}/qr`, {
        headers: { 'x-api-key': CLAVE_API }
      });
      if (resp.ok) {
        const qrData = await resp.json();
        setDatosQr(qrData);
      }
    } catch {
      // Ignorar si el QR aún no está listo
    }
  }, []);

  const iniciarConexion = useCallback(
    async (sessionId = sesionSeleccionada) => {
      setCargando(true);
      setMensajeError(null);
      setEstadoConexion('CONNECTING');
      try {
        const resp = await fetch(
          `${URL_GATEWAY}/api/v1/whatsapp/sessions/${sessionId}/connect`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': CLAVE_API
            },
            body: JSON.stringify({})
          }
        );

        if (!resp.ok) {
          const errData = await resp.json().catch(() => ({}));
          // Si ya estaba conectada o en proceso, no es un error fatal
          if (errData.error === 'SESSION_ALREADY_CONNECTED') {
            setEstadoConexion('CONNECTED');
            return;
          }
        }
        
        // Esperar brevemente a que Baileys emita el QR
        setTimeout(async () => {
          try {
            const stResp = await fetch(`${URL_GATEWAY}/api/v1/whatsapp/sessions/${sessionId}/status`, {
              headers: { 'x-api-key': CLAVE_API }
            });
            if (stResp.ok) {
              const st = await stResp.json();
              setEstadoConexion(st.status);
              setInfoSesion(st);
              if (st.status === 'QR_REQUIRED') {
                consultarQr(sessionId);
              }
            }
          } catch {}
        }, 1200);

      } catch (err) {
        setEstadoConexion('ERROR');
        setMensajeError(err.message);
      } finally {
        setCargando(false);
      }
    },
    [sesionSeleccionada, consultarQr]
  );

  const consultarTodo = useCallback(async () => {
    const inicio = performance.now();
    try {
      // 1. Consultar estado de la sesión seleccionada
      const respSesion = await fetch(
        `${URL_GATEWAY}/api/v1/whatsapp/sessions/${sesionSeleccionada}/status`,
        { headers: { 'x-api-key': CLAVE_API } }
      );

      if (respSesion.ok) {
        const dataSesion = await respSesion.json();
        setInfoSesion(dataSesion);
        setEstadoConexion(dataSesion.status);

        if (dataSesion.status === 'QR_REQUIRED') {
          consultarQr(sesionSeleccionada);
        } else if (dataSesion.status === 'CONNECTED') {
          setDatosQr(null);
        } else if (dataSesion.status === 'DISCONNECTED' || dataSesion.status === 'LOGGED_OUT') {
          setDatosQr(null);
          // Si es la primera vez que se detecta desconectado/logged_out, iniciar conexión automáticamente para dar QR inmediato
          if (!haIntentadoAutoConectar.current) {
            haIntentadoAutoConectar.current = true;
            iniciarConexion(sesionSeleccionada);
          }
        }
      }

      // 2. Consultar lista de todas las sesiones
      try {
        const respTodas = await fetch(`${URL_GATEWAY}/api/v1/whatsapp/sessions`, {
          headers: { 'x-api-key': CLAVE_API }
        });
        if (respTodas.ok) {
          const sesiones = await respTodas.json();
          setListaSesiones(sesiones);
        }
      } catch {}

      // 3. Medir latencia real
      setLatenciaMs(Math.round(performance.now() - inicio));

      // 4. Consultar mensajes reales del backend Spring Boot
      try {
        const respMsg = await fetch(`${URL_BACKEND}/api/v1/webhooks/whatsapp/recent`);
        if (respMsg.ok) {
          const msgs = await respMsg.json();
          setMensajesRecientes(Array.isArray(msgs) ? msgs : []);
        }
      } catch {}

      setMensajeError(null);
    } catch (err) {
      setMensajeError(err.message);
    }
  }, [sesionSeleccionada, consultarQr, iniciarConexion]);

  const desconectar = useCallback(
    async (sessionId = sesionSeleccionada) => {
      setCargando(true);
      try {
        await fetch(`${URL_GATEWAY}/api/v1/whatsapp/sessions/${sessionId}/disconnect`, {
          method: 'POST',
          headers: { 'x-api-key': CLAVE_API }
        });
        setEstadoConexion('DISCONNECTED');
        setDatosQr(null);
        await consultarTodo();
      } catch (err) {
        setMensajeError(err.message);
      } finally {
        setCargando(false);
      }
    },
    [sesionSeleccionada, consultarTodo]
  );

  const enviarMensajePrueba = useCallback(
    async (destinatario, texto, sessionId = sesionSeleccionada) => {
      const resp = await fetch(
        `${URL_GATEWAY}/api/v1/whatsapp/sessions/${sessionId}/send-message`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': CLAVE_API
          },
          body: JSON.stringify({ to: destinatario, text: texto })
        }
      );
      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error al enviar mensaje');
      }
      return await resp.json();
    },
    [sesionSeleccionada]
  );

  useEffect(() => {
    consultarTodo();
    const interval = setInterval(consultarTodo, 2500);
    return () => clearInterval(interval);
  }, [consultarTodo]);

  return {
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
    refrescar: consultarTodo
  };
}
