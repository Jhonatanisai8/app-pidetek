import React, { useState, useEffect, useMemo, useRef } from 'react';

const URL_BACKEND = 'http://localhost:8080';
const URL_CONVERSACIONES = `${URL_BACKEND}/api/v1/conversaciones`;
const URL_BACKEND_RECENT = `${URL_BACKEND}/api/v1/webhooks/whatsapp/recent`;
const URL_GATEWAY = 'http://127.0.0.1:3001';
const CLAVE_API = 'dev_secret_api_key_pedidoflow_12345';

const REINTENTOS_MULTIMEDIA = 2;
const ESPERA_REINTENTO_MS = 2500;

// URL autenticada (cookie JWT) del archivo multimedia en alta resolución guardado por el backend
const obtenerUrlMultimedia = (idMensaje) => {
  if (!idMensaje || idMensaje.startsWith('sent-') || idMensaje.startsWith('bd-')) return null;
  return `${URL_CONVERSACIONES}/mensajes/${encodeURIComponent(idMensaje)}/multimedia`;
};

/**
 * Carga la imagen en alta resolución desde el backend. Si aún no está disponible (por ejemplo,
 * el mensaje acaba de llegar y se está descargando), reintenta y, como último recurso,
 * muestra la miniatura de baja resolución de WhatsApp.
 */
function ImagenMultimedia({ idMensaje, miniatura, alt, className }) {
  const urlAltaResolucion = obtenerUrlMultimedia(idMensaje);
  const [intento, setIntento] = useState(0);
  const [usarMiniatura, setUsarMiniatura] = useState(!urlAltaResolucion);

  useEffect(() => {
    setIntento(0);
    setUsarMiniatura(!urlAltaResolucion);
  }, [urlAltaResolucion]);

  const manejarError = () => {
    if (intento < REINTENTOS_MULTIMEDIA) {
      setTimeout(() => setIntento((n) => n + 1), ESPERA_REINTENTO_MS);
    } else {
      setUsarMiniatura(true);
    }
  };

  if (usarMiniatura) {
    if (!miniatura) return null;
    return <img src={miniatura} alt={alt} className={className} />;
  }

  return (
    <img
      key={intento}
      src={intento > 0 ? `${urlAltaResolucion}?reintento=${intento}` : urlAltaResolucion}
      alt={alt}
      className={className}
      onError={manejarError}
    />
  );
}

/**
 * Reproduce el video en alta resolución guardado por el backend. Si no está disponible,
 * muestra el contenido de respaldo (miniatura con botón de reproducción).
 */
function VideoMultimedia({ idMensaje, miniatura, children }) {
  const urlAltaResolucion = obtenerUrlMultimedia(idMensaje);
  const [conError, setConError] = useState(false);

  useEffect(() => {
    setConError(false);
  }, [urlAltaResolucion]);

  if (!urlAltaResolucion || conError) return children;

  return (
    <div className="rounded-xl overflow-hidden w-[280px] sm:w-[360px] md:w-[420px] max-w-full bg-black border border-black/5 shadow-2xs">
      <video
        src={urlAltaResolucion}
        poster={miniatura || undefined}
        controls
        preload="metadata"
        className="w-full h-auto min-h-[220px] max-h-[460px] block"
        onError={() => setConError(true)}
      />
    </div>
  );
}

export function BandejaEntradaView() {
  const [mensajes, setMensajes] = useState([]);
  const [conversacionesBD, setConversacionesBD] = useState([]);
  const [mensajesBD, setMensajesBD] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [contactoSeleccionadoId, setContactoSeleccionadoId] = useState(null);
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [nuevoMensajeTexto, setNuevoMensajeTexto] = useState('');
  const [enviandoMensaje, setEnviandoMensaje] = useState(false);
  const [mensajesLocalesEnviados, setMensajesLocalesEnviados] = useState([]);
  const [fotosPerfil, setFotosPerfil] = useState({});
  const fotosSolicitadasRef = useRef(new Set());
  const contenedorMensajesRef = useRef(null);

  // Consulta periódica tanto al backend Java (PostgreSQL) como al Gateway de WhatsApp para obtener los mensajes en tiempo real
  const cargarMensajes = async () => {
    try {
      // 0. Conversaciones persistidas en PostgreSQL (Backend Java)
      try {
        const resConv = await fetch(URL_CONVERSACIONES);
        if (resConv.ok) {
          const dataConv = await resConv.json();
          if (Array.isArray(dataConv) && dataConv.length > 0) {
            setConversacionesBD(dataConv);
          }
        }
      } catch {
        // Fallback silencioso si Java está recargando
      }

      const listaCombinada = [];

      // 1. Mensajes en memoria del webhook en backend Java
      try {
        const resJava = await fetch(URL_BACKEND_RECENT);
        if (resJava.ok) {
          const dataJava = await resJava.json();
          if (Array.isArray(dataJava)) {
            listaCombinada.push(...dataJava);
          }
        }
      } catch {
        // Fallback si Java está recargando
      }

      // 2. Mensajes directamente del Gateway de WhatsApp
      try {
        const resGateway = await fetch(`${URL_GATEWAY}/api/v1/whatsapp/sessions/sesion-demo/messages`, {
          headers: { 'X-API-Key': CLAVE_API }
        });
        if (resGateway.ok) {
          const dataGateway = await resGateway.json();
          if (Array.isArray(dataGateway.messages)) {
            listaCombinada.push(...dataGateway.messages);
          }
        }
      } catch {
        // Gateway ocupado o no disponible
      }

      // Unificar por id para evitar duplicados
      const idsVistos = new Set();
      const unificados = [];
      for (const m of listaCombinada) {
        const idMsg = m.id || `${m.from || m.remitente}-${m.timestamp || m.fechaHora}`;
        if (!idsVistos.has(idMsg)) {
          idsVistos.add(idMsg);
          unificados.push(m);
        }
      }

      setMensajes(unificados);
    } catch {
      // Manejo silencioso en polling
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarMensajes();
    const interval = setInterval(cargarMensajes, 2500);
    return () => clearInterval(interval);
  }, []);

  // Agrupar mensajes en conversaciones por remitente/contacto
  const conversaciones = useMemo(() => {
    const mapa = new Map();

    // 0. Sembrar conversaciones históricas desde PostgreSQL (Backend Java)
    conversacionesBD.forEach((c) => {
      if (c.ultimoMensaje === 'Archivo adjunto' || c.ultimoMensaje === '[Sin texto / Archivo adjunto]') return;
      const contactoId = c.contactoTelefono || (c.contactoJid ? c.contactoJid.replace(/@.+$/, '') : String(c.contactoId));
      if (!contactoId) return;

      const nombreContacto = c.contactoNombre?.trim() || `+${contactoId}`;
      const fecha = c.fechaUltimoMensaje || new Date().toISOString();

      mapa.set(contactoId, {
        id: contactoId,
        bdId: c.id,
        remitenteJid: c.contactoJid || `${contactoId}@s.whatsapp.net`,
        sesionId: c.sesionId || 'sesion-demo',
        nombre: nombreContacto,
        ultimoMensaje: c.ultimoMensaje || '',
        ultimoMensajeEsSaliente: Boolean(c.ultimoMensajeEsSaliente),
        ultimoMensajeStatus: c.ultimoMensajeEstado || 'SERVER_ACK',
        mensajesNoLeidos: c.mensajesNoLeidos || 0,
        fecha,
        mensajes: []
      });

      if (c.contactoFotoUrl) {
        setFotosPerfil((prev) => (prev[contactoId] ? prev : { ...prev, [contactoId]: c.contactoFotoUrl }));
      }
    });

    // 1. Procesar mensajes entrantes y salientes en tiempo real
    mensajes.forEach((msg) => {
      const tipoMsg = msg.tipo || msg.type || 'text';
      const textoMsg = msg.texto || msg.text || '';
      const tieneMedia = Boolean(msg.thumbnailUrl || msg.urlMiniatura || msg.fileName || msg.nombreArchivo);
      if (tipoMsg === 'unknown' && !textoMsg.trim() && !tieneMedia) return;

      const remitenteRaw = msg.remitente || msg.from || '';
      const contactoId = remitenteRaw.replace(/@.+$/, '');
      if (!contactoId) return;

      const esSaliente = Boolean(msg.esMio || msg.fromMe);
      const nombreCliente = !esSaliente && (msg.nombreRemitente || msg.senderName)
        ? (msg.nombreRemitente || msg.senderName).trim()
        : null;

      const texto = msg.texto || msg.text || '';
      const fecha = msg.fechaHora || msg.timestamp || new Date().toISOString();
      const sesionId = msg.sesionId || msg.sessionId || 'sesion-demo';

      if (!mapa.has(contactoId)) {
        mapa.set(contactoId, {
          id: contactoId,
          remitenteJid: remitenteRaw,
          sesionId,
          nombre: nombreCliente || `+${contactoId}`,
          ultimoMensaje: texto,
          fecha,
          mensajes: []
        });
      }

      const conv = mapa.get(contactoId);

      // Si tenemos el nombre real del contacto/cliente (proveniente de un mensaje entrante), actualizar el título del chat
      if (nombreCliente && (conv.nombre.startsWith('+') || conv.nombre.toLowerCase().includes('jhsaix'))) {
        conv.nombre = nombreCliente;
      }

      const idMensaje = msg.id || `${contactoId}-${fecha}`;
      const estadoMensaje = msg.status || msg.estado || (esSaliente ? 'SERVER_ACK' : 'READ');
      const yaExiste = conv.mensajes.some((m) => m.id === idMensaje);
      if (!yaExiste) {
        conv.mensajes.push({
          id: idMensaje,
          remitente: contactoId,
          nombre: esSaliente ? 'Tú' : (conv.nombre || nombreCliente || `+${contactoId}`),
          texto,
          fecha,
          esSaliente,
          tipo: msg.tipo || msg.type || 'text',
          status: estadoMensaje,
          thumbnailUrl: msg.thumbnailUrl || msg.urlMiniatura || null,
          mediaDuration: msg.mediaDuration || msg.duracionSegundos || null,
          fileName: msg.fileName || msg.nombreArchivo || null,
          mimetype: msg.mimetype || msg.tipoMime || null
        });
      } else {
        const existente = conv.mensajes.find((m) => m.id === idMensaje);
        if (existente && (msg.status || msg.estado)) {
          existente.status = msg.status || msg.estado;
        }
      }
    });

    // 2. Integrar mensajes locales salientes enviados por el usuario desde esta interfaz
    mensajesLocalesEnviados.forEach((msgSaliente) => {
      const contactoId = msgSaliente.destinatario.replace(/@.+$/, '');
      if (mapa.has(contactoId)) {
        const conv = mapa.get(contactoId);
        const yaExisteLocal = conv.mensajes.some(
          (m) =>
            m.id === msgSaliente.id ||
            (m.texto === msgSaliente.texto &&
              Math.abs(new Date(m.fecha) - new Date(msgSaliente.fecha)) < 15000)
        );
        if (!yaExisteLocal) {
          conv.mensajes.push(msgSaliente);
          conv.ultimoMensaje = msgSaliente.texto;
          conv.ultimoMensajeEsSaliente = true;
          conv.ultimoMensajeStatus = msgSaliente.status || 'SERVER_ACK';
          conv.fecha = msgSaliente.fecha;
        }
      } else {
        mapa.set(contactoId, {
          id: contactoId,
          remitenteJid: msgSaliente.destinatario,
          sesionId: msgSaliente.sesionId,
          nombre: msgSaliente.nombreDestinatario || `+${contactoId}`,
          ultimoMensaje: msgSaliente.texto,
          ultimoMensajeEsSaliente: true,
          ultimoMensajeStatus: msgSaliente.status || 'SERVER_ACK',
          fecha: msgSaliente.fecha,
          mensajes: [msgSaliente]
        });
      }
    });

    // 3. Integrar mensajes históricos de la base de datos para la conversación activa
    if (contactoSeleccionadoId && mapa.has(contactoSeleccionadoId) && mensajesBD.length > 0) {
      const conv = mapa.get(contactoSeleccionadoId);
      mensajesBD.forEach((msgBD) => {
        const adjunto = msgBD.archivosAdjuntos && msgBD.archivosAdjuntos.length > 0 ? msgBD.archivosAdjuntos[0] : null;
        if (
          msgBD.tipo === 'unknown' &&
          (!msgBD.contenido || !msgBD.contenido.trim() || msgBD.contenido === 'Archivo adjunto' || msgBD.contenido === '[Sin texto / Archivo adjunto]') &&
          !adjunto
        ) {
          return;
        }
        const idMsg = msgBD.idMensajeWhatsApp || `bd-${msgBD.id}`;
        const yaExiste = conv.mensajes.some((m) => m.id === idMsg || (m.texto === msgBD.contenido && Math.abs(new Date(m.fecha) - new Date(msgBD.fechaHora)) < 3000));
        
        if (!yaExiste) {
          conv.mensajes.push({
            id: idMsg,
            remitente: contactoSeleccionadoId,
            nombre: msgBD.esSaliente ? 'Tú' : conv.nombre,
            texto: msgBD.contenido,
            fecha: msgBD.fechaHora,
            esSaliente: Boolean(msgBD.esSaliente),
            tipo: msgBD.tipo || 'text',
            status: msgBD.estado || (msgBD.esSaliente ? 'SERVER_ACK' : 'READ'),
            thumbnailUrl: adjunto?.urlMiniatura || null,
            mediaDuration: adjunto?.duracionSegundos || null,
            fileName: adjunto?.nombreArchivo || null,
            mimetype: adjunto?.tipoMime || null
          });
        }
      });
    }

    // Ordenar mensajes de cada conversación cronológicamente
    mapa.forEach((conv) => {
      conv.mensajes.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
      if (conv.mensajes.length > 0) {
        const ultimo = conv.mensajes[conv.mensajes.length - 1];
        conv.ultimoMensaje = ultimo.texto;
        conv.ultimoMensajeEsSaliente = ultimo.esSaliente;
        conv.ultimoMensajeStatus = ultimo.status;
        conv.fecha = ultimo.fecha;
      }
    });

    // Convertir a lista y ordenar por fecha más reciente
    return Array.from(mapa.values()).sort(
      (a, b) => new Date(b.fecha) - new Date(a.fecha)
    );
  }, [mensajes, mensajesLocalesEnviados, conversacionesBD, mensajesBD, contactoSeleccionadoId]);

  // Si no hay contacto seleccionado, seleccionar el primero por defecto cuando cargue
  useEffect(() => {
    if (!contactoSeleccionadoId && conversaciones.length > 0) {
      setContactoSeleccionadoId(conversaciones[0].id);
    }
  }, [conversaciones, contactoSeleccionadoId]);

  // Desplazar al final del chat al recibir o enviar mensaje
  useEffect(() => {
    if (contenedorMensajesRef.current) {
      contenedorMensajesRef.current.scrollTop = contenedorMensajesRef.current.scrollHeight;
    }
  }, [contactoSeleccionadoId, mensajes, mensajesBD, mensajesLocalesEnviados]);

  const conversacionActiva = useMemo(() => {
    return conversaciones.find((c) => c.id === contactoSeleccionadoId) || null;
  }, [conversaciones, contactoSeleccionadoId]);

  // Cargar mensajes históricos de la base de datos PostgreSQL cuando cambia la conversación activa
  useEffect(() => {
    if (!conversacionActiva?.bdId) return;

    const bdId = conversacionActiva.bdId;
    fetch(`${URL_CONVERSACIONES}/${bdId}/mensajes`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setMensajesBD(data);
        }
      })
      .catch(() => {});

    // Marcar como leída en la base de datos
    fetch(`${URL_CONVERSACIONES}/${bdId}/leida`, { method: 'PUT' }).catch(() => {});
  }, [conversacionActiva?.bdId]);

  // Sincronizar lectura con WhatsApp (despeja el badge verde de no leído en WhatsApp Web/Móvil)
  useEffect(() => {
    if (!contactoSeleccionadoId || !conversacionActiva) return;

    const mensajesEntrantesIds = conversacionActiva.mensajes
      .filter((m) => !m.esSaliente && m.id && !m.id.startsWith('sent-'))
      .map((m) => m.id);

    if (mensajesEntrantesIds.length === 0) return;

    const sesionId = conversacionActiva.sesionId || 'sesion-demo';
    const targetChat = conversacionActiva.remitenteJid || conversacionActiva.id;

    fetch(`${URL_GATEWAY}/api/v1/whatsapp/sessions/${sesionId}/read`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAVE_API
      },
      body: JSON.stringify({
        chatId: targetChat,
        messageIds: mensajesEntrantesIds
      })
    }).catch(() => {});
  }, [contactoSeleccionadoId, conversacionActiva?.mensajes?.length]);

  // Cargar fotos de perfil reales de los contactos vía Baileys
  useEffect(() => {
    conversaciones.forEach((conv) => {
      if (fotosSolicitadasRef.current.has(conv.id)) return;
      fotosSolicitadasRef.current.add(conv.id);

      const sesionId = conv.sesionId || 'sesion-demo';
      const targetJid = conv.remitenteJid || conv.id;

      fetch(`${URL_GATEWAY}/api/v1/whatsapp/sessions/${sesionId}/contacts/${encodeURIComponent(targetJid)}/photo`, {
        headers: { 'x-api-key': CLAVE_API }
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.profilePictureUrl) {
            setFotosPerfil((prev) => ({ ...prev, [conv.id]: data.profilePictureUrl }));
          }
        })
        .catch(() => {});
    });
  }, [conversaciones]);

  // Filtrado de chats por búsqueda
  const conversacionesFiltradas = useMemo(() => {
    return conversaciones.filter((conv) => {
      const matchBusqueda =
        conv.nombre.toLowerCase().includes(textoBusqueda.toLowerCase()) ||
        conv.id.includes(textoBusqueda) ||
        conv.ultimoMensaje.toLowerCase().includes(textoBusqueda.toLowerCase());

      return matchBusqueda;
    });
  }, [conversaciones, textoBusqueda]);

  // Enviar mensaje de respuesta real vía WhatsApp Gateway
  const handleEnviarMensaje = async (e) => {
    e.preventDefault();
    if (!nuevoMensajeTexto.trim() || !conversacionActiva || enviandoMensaje) return;

    const textoAEnviar = nuevoMensajeTexto.trim();
    const destinatario = conversacionActiva.remitenteJid || `${conversacionActiva.id}@s.whatsapp.net`;
    const sesionId = conversacionActiva.sesionId || 'sesion-demo';

    setEnviandoMensaje(true);
    try {
      const resp = await fetch(`${URL_GATEWAY}/api/v1/whatsapp/sessions/${sesionId}/send-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': CLAVE_API
        },
        body: JSON.stringify({
          to: destinatario,
          text: textoAEnviar
        })
      });

      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));
        throw new Error(errorData.message || `Error del Gateway HTTP ${resp.status}`);
      }

      const dataResp = await resp.json().catch(() => ({}));

      // Agregar a mensajes locales salientes de inmediato
      const nuevoSaliente = {
        id: dataResp?.messageId || `sent-${Date.now()}`,
        destinatario,
        sesionId,
        nombreDestinatario: conversacionActiva.nombre,
        texto: textoAEnviar,
        fecha: new Date().toISOString(),
        esSaliente: true,
        tipo: 'text',
        status: 'SERVER_ACK' // Inicia en 1 check gris al despacharse al servidor
      };

      setMensajesLocalesEnviados((prev) => [...prev, nuevoSaliente]);
      setNuevoMensajeTexto('');
    } catch (err) {
      alert(`No se pudo enviar el mensaje: ${err.message}`);
    } finally {
      setEnviandoMensaje(false);
    }
  };

  const renderizarCheckEstado = (status) => {
    switch (status) {
      case 'READ':
      case 'PLAYED':
      case 4:
      case 5:
        return (
          <span
            className="material-symbols-outlined text-[16px] text-[#53bdeb] font-bold leading-none align-middle"
            title="Leído (Visto)"
          >
            done_all
          </span>
        );
      case 'DELIVERY_ACK':
      case 3:
        return (
          <span
            className="material-symbols-outlined text-[16px] text-[#8696a0] font-medium leading-none align-middle"
            title="Entregado (No leído aún)"
          >
            done_all
          </span>
        );
      case 'SERVER_ACK':
      case 2:
        return (
          <span
            className="material-symbols-outlined text-[16px] text-[#8696a0] font-medium leading-none align-middle"
            title="Enviado al servidor"
          >
            check
          </span>
        );
      case 'PENDING':
      case 1:
        return (
          <span
            className="material-symbols-outlined text-[14px] text-[#8696a0] leading-none align-middle"
            title="Enviando..."
          >
            schedule
          </span>
        );
      default:
        return (
          <span
            className="material-symbols-outlined text-[16px] text-[#8696a0] font-medium leading-none align-middle"
            title="Enviado"
          >
            check
          </span>
        );
    }
  };

  const formatearHora = (isoString) => {
    if (!isoString) return '';
    try {
      const fecha = new Date(isoString);
      return fecha.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const formatearDuracion = (segundos) => {
    if (!segundos || isNaN(segundos)) return '0:00';
    const mins = Math.floor(segundos / 60);
    const secs = Math.floor(segundos % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="w-full h-[calc(100vh-4rem)] flex overflow-hidden bg-surface text-on-surface font-sans select-none border-t border-surface-container">
      
      {/* ======================================================== */}
      {/* 1. COLUMNA LATERAL IZQUIERDA (LISTA DE CHATS CON ESTILO DEL SISTEMA) */}
      {/* ======================================================== */}
      <aside className="w-full sm:w-[380px] lg:w-[410px] flex-shrink-0 flex flex-col border-r border-surface-container bg-surface-container-lowest">
        
        {/* Cabecera Superior estilo WhatsApp adaptada a PedidoFlow */}
        <div className="h-16 px-space-md bg-surface-container-low flex items-center justify-between border-b border-surface-container">
          <div className="flex items-center gap-space-sm">
            <div className="w-9 h-9 rounded-xl bg-primary-container text-on-primary flex items-center justify-center font-bold text-base shadow-sm">
              <span className="material-symbols-outlined text-[20px]">chat</span>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-primary">
                WhatsApp
              </span>
              <span className="text-[11px] text-secondary font-medium">
                Sincronizado en vivo
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-on-surface-variant">
            <button
              onClick={cargarMensajes}
              className="w-9 h-9 rounded-lg hover:bg-surface-container flex items-center justify-center transition-colors text-on-surface-variant hover:text-primary"
              title="Actualizar chats"
            >
              <span className="material-symbols-outlined text-[20px]">sync</span>
            </button>
            <button
              className="w-9 h-9 rounded-lg bg-primary-container hover:bg-primary flex items-center justify-center transition-colors text-on-primary shadow-xs"
              title="Nuevo chat"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
            </button>
            <button
              className="w-9 h-9 rounded-lg hover:bg-surface-container flex items-center justify-center transition-colors"
              title="Opciones"
            >
              <span className="material-symbols-outlined text-[20px]">more_vert</span>
            </button>
          </div>
        </div>

        {/* Buscador de Chats */}
        <div className="p-space-sm bg-surface-container-lowest border-b border-surface-container">
          <div className="flex items-center gap-2 bg-surface-container px-3 py-1.5 rounded-lg text-on-surface-variant focus-within:ring-2 focus-within:ring-primary focus-within:bg-surface-container-lowest transition-all">
            <span className="material-symbols-outlined text-[18px] text-primary">search</span>
            <input
              type="text"
              placeholder="Buscar o empezar un nuevo chat"
              value={textoBusqueda}
              onChange={(e) => setTextoBusqueda(e.target.value)}
              className="bg-transparent border-none outline-none font-body-sm text-body-sm text-on-surface placeholder:text-on-surface-variant w-full"
            />
            {textoBusqueda && (
              <button onClick={() => setTextoBusqueda('')} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Lista de Conversaciones */}
        <div className="flex-1 overflow-y-auto divide-y divide-surface-container">
          {cargando && conversaciones.length === 0 ? (
            <div className="p-8 flex flex-col items-center justify-center text-center gap-2 text-on-surface-variant">
              <div className="w-8 h-8 rounded-full border-2 border-surface-container border-t-primary animate-spin"></div>
              <p className="text-xs">Sincronizando chats...</p>
            </div>
          ) : conversacionesFiltradas.length === 0 ? (
            <div className="p-8 flex flex-col items-center justify-center text-center gap-3 text-on-surface-variant">
              <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[24px]">chat_bubble_outline</span>
              </div>
              <p className="text-sm text-on-surface font-semibold">Aún no hay chats de clientes</p>
              <p className="text-xs max-w-[240px] leading-relaxed">
                Los mensajes que tus clientes envíen al WhatsApp conectado aparecerán aquí en vivo.
              </p>
            </div>
          ) : (
            conversacionesFiltradas.map((conv) => {
              const estaSeleccionado = conv.id === contactoSeleccionadoId;
              const inicial = conv.nombre ? conv.nombre.trim()[0].toUpperCase() : 'C';

              return (
                <div
                  key={conv.id}
                  onClick={() => setContactoSeleccionadoId(conv.id)}
                  className={`px-space-md py-3 flex items-center gap-3 cursor-pointer transition-colors border-l-4 ${
                    estaSeleccionado
                      ? 'bg-surface-container border-primary shadow-2xs'
                      : 'hover:bg-surface-container-low border-transparent'
                  }`}
                >
                  {/* Avatar con Foto o Inicial */}
                  <div className="relative flex-shrink-0">
                    <div className="w-11 h-11 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-base shadow-xs overflow-hidden">
                      {fotosPerfil[conv.id] ? (
                        <img
                          src={fotosPerfil[conv.id]}
                          alt={conv.nombre}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      ) : (
                        inicial
                      )}
                    </div>
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-secondary rounded-full border-2 border-surface-container-lowest"></span>
                  </div>

                  {/* Detalle del Chat */}
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-on-surface text-sm truncate">
                        {conv.nombre}
                      </span>
                      <span className="text-[11px] text-secondary font-semibold flex-shrink-0 font-mono">
                        {formatearHora(conv.fecha)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1 mt-0.5">
                      <div className="flex items-center gap-1 min-w-0 text-on-surface-variant text-xs truncate">
                        {conv.ultimoMensajeEsSaliente && (
                          <span className="flex-shrink-0">
                            {renderizarCheckEstado(conv.ultimoMensajeStatus)}
                          </span>
                        )}
                        <span className="truncate">{conv.ultimoMensaje || 'Archivo adjunto'}</span>
                      </div>
                      {conv.mensajesNoLeidos > 0 ? (
                        <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#25d366] text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 shadow-xs">
                          {conv.mensajesNoLeidos}
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded-full bg-secondary-container text-on-secondary-container font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                          {conv.mensajes.length}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* ======================================================== */}
      {/* 2. COLUMNA DERECHA (PANTALLA DE CHAT O PLACEHOLDER) */}
      {/* ======================================================== */}
      <section className="flex-1 flex flex-col bg-surface-container-low relative overflow-hidden">
        
        {conversacionActiva ? (
          /* ================= CHAT ACTIVO ================= */
          <div className="flex-1 flex flex-col h-full">
            
            {/* Header del Chat */}
            <div className="h-16 px-space-md bg-surface-container-lowest flex items-center justify-between border-b border-surface-container flex-shrink-0 z-10 shadow-2xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-base shadow-xs overflow-hidden flex-shrink-0">
                  {fotosPerfil[conversacionActiva.id] ? (
                    <img
                      src={fotosPerfil[conversacionActiva.id]}
                      alt={conversacionActiva.nombre}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  ) : (
                    conversacionActiva.nombre ? conversacionActiva.nombre.trim()[0].toUpperCase() : 'C'
                  )}
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-sm text-on-surface leading-tight">
                    {conversacionActiva.nombre}
                  </span>
                  <span className="text-xs text-on-surface-variant flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                    +{conversacionActiva.id} • <span className="text-secondary font-medium">En línea</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-on-surface-variant">
                <button className="w-9 h-9 rounded-lg hover:bg-surface-container flex items-center justify-center transition-colors hover:text-primary">
                  <span className="material-symbols-outlined text-[20px]">search</span>
                </button>
                <button className="w-9 h-9 rounded-lg hover:bg-surface-container flex items-center justify-center transition-colors hover:text-primary">
                  <span className="material-symbols-outlined text-[20px]">attach_file</span>
                </button>
                <button className="w-9 h-9 rounded-lg hover:bg-surface-container flex items-center justify-center transition-colors hover:text-primary">
                  <span className="material-symbols-outlined text-[20px]">more_vert</span>
                </button>
              </div>
            </div>

            {/* Cuerpo de Mensajes con textura suave adaptada */}
            <div
              ref={contenedorMensajesRef}
              className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-3 bg-surface-container-low"
              style={{
                backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(0, 63, 96, 0.04) 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            >
              {/* Separador de Fecha */}
              <div className="flex justify-center my-1">
                <span className="bg-surface-container text-on-surface-variant text-[11px] font-semibold px-3 py-1 rounded-full uppercase tracking-wider shadow-2xs border border-surface-container-high">
                  Hoy
                </span>
              </div>

              {/* Lista de Mensajes */}
              {conversacionActiva.mensajes.map((msg, idx) => {
                const esSaliente = msg.esSaliente;

                return (
                  <div
                    key={msg.id || idx}
                    className={`flex flex-col ${esSaliente ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`rounded-2xl ${
                        msg.tipo === 'video' || msg.tipo === 'image'
                          ? 'p-2 w-fit max-w-[92%] sm:max-w-[440px] md:max-w-[480px]'
                          : 'max-w-[85%] sm:max-w-[70%] px-4 py-2.5'
                      } shadow-sm text-sm leading-relaxed relative ${
                        esSaliente
                          ? 'bg-[#d9fdd3] text-[#111b21] rounded-tr-xs border border-[#b2e2b0]'
                          : 'bg-surface-container-lowest text-on-surface rounded-tl-xs border border-surface-container'
                      }`}
                    >
                      {/* Contenido del Mensaje según su tipo */}
                      {msg.tipo === 'video' ? (
                        <div className="flex flex-col gap-1.5">
                          {msg.thumbnailUrl || msg.id ? (
                            <VideoMultimedia idMensaje={msg.id} miniatura={msg.thumbnailUrl}>
                            <div className="relative rounded-xl overflow-hidden w-[280px] sm:w-[360px] md:w-[420px] max-w-full bg-black/10 group cursor-pointer border border-black/5 shadow-2xs">
                              <img
                                src={msg.thumbnailUrl || ''}
                                alt="Video preview"
                                className="w-full h-auto min-h-[220px] max-h-[460px] object-cover block"
                              />
                              {/* Overlay botón de reproducción */}
                              <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/35 transition-colors">
                                <div className="w-14 h-14 rounded-full bg-black/60 backdrop-blur-xs flex items-center justify-center text-white border border-white/20 shadow-lg group-hover:scale-105 transition-transform">
                                  <span className="material-symbols-outlined text-[34px] ml-0.5">play_arrow</span>
                                </div>
                              </div>
                              {/* Chip de duración */}
                              <div className="absolute bottom-2.5 left-2.5 bg-black/75 backdrop-blur-xs px-2.5 py-1 rounded-md text-white text-[12px] font-mono flex items-center gap-1.5 shadow-sm">
                                <span className="material-symbols-outlined text-[15px]">videocam</span>
                                <span>{formatearDuracion(msg.mediaDuration)}</span>
                              </div>
                            </div>
                            </VideoMultimedia>
                          ) : (
                            <div className="flex items-center gap-3 py-1 px-2.5">
                              <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary flex items-center justify-center flex-shrink-0 shadow-2xs">
                                <span className="material-symbols-outlined text-[22px]">videocam</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="font-semibold text-xs text-on-surface">Video de WhatsApp</span>
                                <span className="text-[11px] text-on-surface-variant font-mono">
                                  {msg.mediaDuration ? formatearDuracion(msg.mediaDuration) : 'Video'}
                                </span>
                              </div>
                            </div>
                          )}
                          {msg.texto && (
                            <p className="whitespace-pre-wrap break-words px-2 pt-0.5">{msg.texto}</p>
                          )}
                        </div>
                      ) : msg.tipo === 'image' ? (
                        <div className="flex flex-col gap-1.5">
                          {msg.thumbnailUrl || msg.id ? (
                            <div className="rounded-xl overflow-hidden w-[280px] sm:w-[360px] md:w-[420px] max-w-full bg-black/5 border border-black/5 shadow-2xs">
                              <ImagenMultimedia
                                idMensaje={msg.id}
                                miniatura={msg.thumbnailUrl}
                                alt="Foto"
                                className="w-full h-auto min-h-[220px] max-h-[480px] object-cover block cursor-pointer hover:opacity-95 transition-opacity"
                              />
                            </div>
                          ) : (
                            <div className="flex items-center gap-3 py-1 px-2.5">
                              <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary flex items-center justify-center flex-shrink-0 shadow-2xs">
                                <span className="material-symbols-outlined text-[22px]">image</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="font-semibold text-xs text-on-surface">Foto de WhatsApp</span>
                                <span className="text-[11px] text-on-surface-variant">Imagen</span>
                              </div>
                            </div>
                          )}
                          {msg.texto && (
                            <p className="whitespace-pre-wrap break-words px-2 pt-0.5">{msg.texto}</p>
                          )}
                        </div>
                      ) : msg.tipo === 'audio' ? (
                        <div className="flex items-center gap-3.5 py-1.5 px-1.5 min-w-[240px] sm:min-w-[280px]">
                          <div className="w-11 h-11 rounded-full bg-[#53bdeb] text-white flex items-center justify-center flex-shrink-0 shadow-xs cursor-pointer hover:scale-105 transition-transform">
                            <span className="material-symbols-outlined text-[24px] ml-0.5">play_arrow</span>
                          </div>
                          <div className="flex-1 flex flex-col justify-center gap-1.5">
                            <div className="flex items-center gap-0.5 h-5">
                              {[40, 70, 30, 90, 60, 100, 45, 80, 50, 35, 75, 95, 60, 40, 85, 55, 30, 70, 45, 85].map((h, i) => (
                                <span
                                  key={i}
                                  className="w-1 bg-[#53bdeb]/60 rounded-full"
                                  style={{ height: `${h}%` }}
                                />
                              ))}
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-on-surface-variant font-mono">
                              <span>{formatearDuracion(msg.mediaDuration)}</span>
                              <span className="flex items-center gap-0.5">
                                <span className="material-symbols-outlined text-[13px] text-[#53bdeb]">mic</span>
                                Voz
                              </span>
                            </div>
                          </div>
                        </div>
                      ) : msg.tipo === 'document' ? (
                        <div className="flex items-center gap-3.5 py-2 px-2 min-w-[250px] sm:min-w-[300px]">
                          <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                            <span className="material-symbols-outlined text-[26px]">description</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-xs text-on-surface truncate">
                              {msg.fileName || 'Documento adjunto'}
                            </p>
                            <span className="text-[11px] text-on-surface-variant uppercase font-mono">
                              {msg.mimetype?.split('/')[1] || 'Archivo'}
                            </span>
                          </div>
                        </div>
                      ) : msg.tipo === 'sticker' ? (
                        <span className="italic text-on-surface-variant flex items-center gap-1.5 py-0.5">
                          <span className="material-symbols-outlined text-[18px] text-primary">note</span>
                          Sticker
                        </span>
                      ) : msg.texto ? (
                        <p className="whitespace-pre-wrap break-words">{msg.texto}</p>
                      ) : (
                        <span className="italic text-on-surface-variant flex items-center gap-1.5 py-0.5">
                          <span className="material-symbols-outlined text-[18px] text-primary">attach_file</span>
                          Archivo adjunto
                        </span>
                      )}

                      {/* Hora y Visto según estado real (Enviado: 1 check gris, Entregado: 2 checks gris, Leído: 2 checks azul) */}
                      <div className="flex items-center justify-end gap-1 mt-1 text-[11px] text-[#667781] float-right ml-3 -mb-0.5 select-none px-1">
                        <span className="font-mono text-[10px]">{formatearHora(msg.fecha)}</span>
                        {esSaliente && renderizarCheckEstado(msg.status)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Barra Inferior para Escribir Mensajes */}
            <div className="min-h-16 px-space-md py-2.5 bg-surface-container-lowest flex items-center gap-2 border-t border-surface-container flex-shrink-0 shadow-2xs">
              <button
                type="button"
                className="w-9 h-9 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary flex items-center justify-center transition-colors"
                title="Emojis"
              >
                <span className="material-symbols-outlined text-[22px]">sentiment_satisfied</span>
              </button>

              <button
                type="button"
                className="w-9 h-9 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary flex items-center justify-center transition-colors"
                title="Adjuntar archivo"
              >
                <span className="material-symbols-outlined text-[22px]">attach_file</span>
              </button>

              <form onSubmit={handleEnviarMensaje} className="flex-1 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Escribe un mensaje aquí..."
                  value={nuevoMensajeTexto}
                  onChange={(e) => setNuevoMensajeTexto(e.target.value)}
                  disabled={enviandoMensaje}
                  className="flex-1 bg-surface-container text-on-surface placeholder:text-on-surface-variant text-sm px-4 py-2 rounded-lg border-none outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all"
                />

                <button
                  type="submit"
                  disabled={enviandoMensaje || !nuevoMensajeTexto.trim()}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    nuevoMensajeTexto.trim()
                      ? 'bg-primary-container text-on-primary hover:bg-primary active:scale-95 shadow-xs'
                      : 'bg-surface-container text-on-surface-variant cursor-not-allowed'
                  }`}
                  title="Enviar mensaje"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {enviandoMensaje ? 'sync' : 'send'}
                  </span>
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* ================= PANTALLA DE BIENVENIDA (INTEGRADA A PEDIDOFLOW) ================= */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-surface-container-low select-none">
            
            {/* Tarjeta Central Ilustrativa */}
            <div className="bg-surface-container-lowest p-8 rounded-2xl shadow-sm border border-surface-container flex flex-col items-center max-w-md w-full gap-5">
              
              {/* Ilustración de Dispositivos */}
              <div className="w-20 h-20 rounded-2xl bg-secondary-container text-secondary flex items-center justify-center shadow-xs">
                <div className="relative">
                  <span className="material-symbols-outlined text-[42px]">
                    laptop_chromebook
                  </span>
                  <span className="material-symbols-outlined text-[20px] text-primary absolute -bottom-1 -right-1 bg-surface-container-lowest rounded-full p-0.5">
                    phone_in_talk
                  </span>
                </div>
              </div>

              {/* Título y Descripción */}
              <div className="flex flex-col gap-1.5">
                <h2 className="text-on-surface font-bold text-xl tracking-tight">
                  WhatsApp Web en Vivo
                </h2>
                <p className="text-on-surface-variant text-xs leading-relaxed">
                  Conexión directa con tus clientes. Envía y recibe mensajes, cotizaciones y pedidos en tiempo real con el bot inteligente activo.
                </p>
              </div>

              {/* Botón Central */}
              <button
                onClick={() => {
                  if (conversaciones.length > 0) {
                    setContactoSeleccionadoId(conversaciones[0].id);
                  }
                }}
                className="bg-primary-container hover:bg-primary text-on-primary font-bold text-xs px-5 py-2.5 rounded-lg transition-all shadow-xs active:scale-95"
              >
                Abrir Primer Chat
              </button>
            </div>

            {/* Accesos Rápidos Inferiores */}
            <div className="mt-8 flex items-center gap-6 text-on-surface-variant text-xs">
              <div className="flex flex-col items-center gap-1.5 hover:text-primary cursor-pointer transition-colors">
                <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[18px]">description</span>
                </div>
                <span className="text-[11px] font-medium">Enviar catálogo</span>
              </div>

              <div className="flex flex-col items-center gap-1.5 hover:text-primary cursor-pointer transition-colors">
                <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[18px]">person_add</span>
                </div>
                <span className="text-[11px] font-medium">Nuevo contacto</span>
              </div>

              <div className="flex flex-col items-center gap-1.5 hover:text-primary cursor-pointer transition-colors">
                <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                </div>
                <span className="text-[11px] font-medium">Bot comercial</span>
              </div>
            </div>

            {/* Indicador de Cifrado */}
            <div className="absolute bottom-6 flex items-center gap-1.5 text-on-surface-variant text-[11px]">
              <span className="material-symbols-outlined text-[14px] text-secondary">lock</span>
              <span>Cifrado de extremo a extremo con WhatsApp Baileys</span>
            </div>
          </div>
        )}

      </section>

    </div>
  );
}
