package com.isai.backend.app.mensajeria.servicio;

import com.isai.backend.app.bot.WhatsAppGatewayClient;
import com.isai.backend.app.mensajeria.dto.AdjuntoRecibidoEvento;
import com.isai.backend.app.mensajeria.dto.ContenidoMultimediaDto;
import com.isai.backend.app.mensajeria.dto.DatosDescargaAdjuntoDto;
import com.isai.backend.app.mensajeria.repositorio.ArchivoAdjuntoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Descarga desde el Gateway los archivos multimedia (fotos, videos, audios, documentos) de los
 * mensajes de WhatsApp y los guarda en disco, para no depender de la memoria temporal del Gateway.
 */
@Service
public class MultimediaMensajeService {

    private static final Logger log = LoggerFactory.getLogger(MultimediaMensajeService.class);

    private static final Map<String, String> EXTENSIONES_POR_MIME = Map.ofEntries(
            Map.entry("image/jpeg", ".jpg"),
            Map.entry("image/png", ".png"),
            Map.entry("image/webp", ".webp"),
            Map.entry("image/gif", ".gif"),
            Map.entry("video/mp4", ".mp4"),
            Map.entry("video/3gpp", ".3gp"),
            Map.entry("audio/ogg", ".ogg"),
            Map.entry("audio/mpeg", ".mp3"),
            Map.entry("audio/mp4", ".m4a"),
            Map.entry("application/pdf", ".pdf"));

    private final ArchivoAdjuntoRepository archivoAdjuntoRepository;
    private final WhatsAppGatewayClient clienteGateway;
    private final Path directorioMultimedia;
    private final long tamanoMaximoBytes;

    /** Evita descargar dos veces el mismo mensaje si llegan peticiones simultáneas. */
    private final ConcurrentHashMap<String, Object> candadosPorMensaje = new ConcurrentHashMap<>();

    public MultimediaMensajeService(
            ArchivoAdjuntoRepository archivoAdjuntoRepository,
            WhatsAppGatewayClient clienteGateway,
            @Value("${app.upload.dir:uploads}") String directorioSubidas,
            @Value("${app.multimedia.tamano-maximo-bytes:52428800}") long tamanoMaximoBytes
    ) {
        this.archivoAdjuntoRepository = archivoAdjuntoRepository;
        this.clienteGateway = clienteGateway;
        this.tamanoMaximoBytes = tamanoMaximoBytes;
        this.directorioMultimedia = Paths.get(directorioSubidas, "mensajes").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.directorioMultimedia);
        } catch (IOException e) {
            throw new IllegalStateException("No se pudo crear la carpeta de multimedia: " + directorioMultimedia, e);
        }
    }

    /**
     * Al confirmarse en BD un mensaje con multimedia, lo descarga en segundo plano mientras
     * el Gateway todavía lo conserva en memoria.
     */
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void alRecibirAdjunto(AdjuntoRecibidoEvento evento) {
        try {
            obtenerArchivoLocal(evento.idMensajeWhatsApp());
        } catch (Exception e) {
            log.warn("Error descargando multimedia del mensaje [{}]: {}", evento.idMensajeWhatsApp(), e.getMessage());
        }
    }

    /**
     * Devuelve el archivo multimedia del mensaje guardado en disco. Si todavía no existe,
     * intenta descargarlo del Gateway en ese momento.
     */
    public Optional<ArchivoMultimedia> obtenerArchivoLocal(String idMensajeWhatsApp) {
        Optional<DatosDescargaAdjuntoDto> datosOpt = buscarDatos(idMensajeWhatsApp);
        if (datosOpt.isEmpty()) {
            return Optional.empty();
        }

        Optional<ArchivoMultimedia> existente = cargarDesdeDisco(datosOpt.get());
        if (existente.isPresent()) {
            return existente;
        }

        Object candado = candadosPorMensaje.computeIfAbsent(idMensajeWhatsApp, k -> new Object());
        try {
            synchronized (candado) {
                // Releer: otra petición pudo haberlo descargado mientras esperábamos
                DatosDescargaAdjuntoDto datos = buscarDatos(idMensajeWhatsApp).orElse(datosOpt.get());
                Optional<ArchivoMultimedia> yaDescargado = cargarDesdeDisco(datos);
                if (yaDescargado.isPresent()) {
                    return yaDescargado;
                }
                return descargarYGuardar(datos);
            }
        } finally {
            candadosPorMensaje.remove(idMensajeWhatsApp);
        }
    }

    private Optional<DatosDescargaAdjuntoDto> buscarDatos(String idMensajeWhatsApp) {
        List<DatosDescargaAdjuntoDto> lista = archivoAdjuntoRepository.buscarDatosDescargaPorIdMensajeWhatsApp(idMensajeWhatsApp);
        return lista.isEmpty() ? Optional.empty() : Optional.of(lista.get(0));
    }

    private Optional<ArchivoMultimedia> descargarYGuardar(DatosDescargaAdjuntoDto datos) {
        Optional<ContenidoMultimediaDto> descarga =
                clienteGateway.descargarMultimedia(datos.identificadorSesion(), datos.idMensajeWhatsApp());
        if (descarga.isEmpty()) {
            return Optional.empty();
        }

        ContenidoMultimediaDto contenido = descarga.get();
        if (contenido.contenido().length > tamanoMaximoBytes) {
            log.warn("Multimedia del mensaje [{}] supera el tamaño máximo ({} bytes), no se guarda",
                    datos.idMensajeWhatsApp(), contenido.contenido().length);
            return Optional.empty();
        }

        String tipoMime = esMimeUtil(contenido.tipoMime()) ? contenido.tipoMime() : datos.tipoMime();
        String nombreArchivo = UUID.randomUUID() + obtenerExtension(tipoMime, datos.nombreArchivo());
        Path destino = directorioMultimedia.resolve(nombreArchivo).normalize();

        try {
            Files.write(destino, contenido.contenido());
        } catch (IOException e) {
            log.error("No se pudo guardar el multimedia del mensaje [{}]: {}", datos.idMensajeWhatsApp(), e.getMessage());
            return Optional.empty();
        }

        archivoAdjuntoRepository.actualizarRutaLocal(
                datos.adjuntoId(), nombreArchivo, (long) contenido.contenido().length, tipoMime);
        log.info("Multimedia del mensaje [{}] guardado en disco ({} bytes)", datos.idMensajeWhatsApp(), contenido.contenido().length);

        return cargarRecurso(nombreArchivo).map(r -> new ArchivoMultimedia(r, tipoMime));
    }

    private Optional<ArchivoMultimedia> cargarDesdeDisco(DatosDescargaAdjuntoDto datos) {
        if (datos.rutaLocal() == null || datos.rutaLocal().isBlank()) {
            return Optional.empty();
        }
        return cargarRecurso(datos.rutaLocal()).map(r -> new ArchivoMultimedia(r, datos.tipoMime()));
    }

    private Optional<Resource> cargarRecurso(String nombreArchivo) {
        Path archivo = directorioMultimedia.resolve(nombreArchivo).normalize();
        if (!archivo.startsWith(directorioMultimedia)) {
            log.warn("Ruta de multimedia fuera del directorio permitido: {}", nombreArchivo);
            return Optional.empty();
        }
        try {
            Resource recurso = new UrlResource(archivo.toUri());
            return recurso.exists() && recurso.isReadable() ? Optional.of(recurso) : Optional.empty();
        } catch (MalformedURLException e) {
            return Optional.empty();
        }
    }

    private boolean esMimeUtil(String tipoMime) {
        return tipoMime != null && !tipoMime.isBlank() && !tipoMime.startsWith("application/octet-stream");
    }

    private String obtenerExtension(String tipoMime, String nombreOriginal) {
        if (tipoMime != null) {
            String mimeBase = tipoMime.split(";")[0].trim().toLowerCase(Locale.ROOT);
            String extension = EXTENSIONES_POR_MIME.get(mimeBase);
            if (extension != null) {
                return extension;
            }
        }
        if (nombreOriginal != null) {
            int punto = nombreOriginal.lastIndexOf('.');
            if (punto >= 0 && punto < nombreOriginal.length() - 1) {
                String extension = nombreOriginal.substring(punto).toLowerCase(Locale.ROOT);
                if (extension.matches("\\.[a-z0-9]{1,8}")) {
                    return extension;
                }
            }
        }
        return ".bin";
    }

    /**
     * Archivo multimedia listo para servirse al frontend.
     */
    public record ArchivoMultimedia(Resource recurso, String tipoMime) {}
}
