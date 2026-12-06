package com.isai.backend.app.producto.servicio;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class AlmacenamientoArchivoService {

    private final Path rutaDirectorioSubidas;

    public AlmacenamientoArchivoService(@Value("${app.upload.dir:uploads}") String rutaDirectorio) {
        this.rutaDirectorioSubidas = Paths.get(rutaDirectorio).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.rutaDirectorioSubidas);
        } catch (IOException e) {
            throw new RuntimeException("No se pudo inicializar la carpeta de uploads: " + rutaDirectorio, e);
        }
    }

    public String guardarArchivo(MultipartFile archivo) {
        if (archivo == null || archivo.isEmpty()) {
            throw new IllegalArgumentException("El archivo proporcionado está vacío.");
        }

        String nombreOriginal = archivo.getOriginalFilename() != null ? archivo.getOriginalFilename() : "archivo";
        String extension = "";
        int ultimoPunto = nombreOriginal.lastIndexOf(".");
        if (ultimoPunto >= 0) {
            extension = nombreOriginal.substring(ultimoPunto);
        }

        // Generar nombre único para evitar colisiones
        String nombreUnico = UUID.randomUUID().toString() + extension;

        try {
            Path destino = this.rutaDirectorioSubidas.resolve(nombreUnico).normalize();
            Files.copy(archivo.getInputStream(), destino, StandardCopyOption.REPLACE_EXISTING);
            return "/api/v1/productos/uploads/" + nombreUnico;
        } catch (IOException e) {
            throw new RuntimeException("Error al guardar archivo en uploads", e);
        }
    }

    public Resource cargarComoRecurso(String nombreArchivo) {
        try {
            Path archivo = this.rutaDirectorioSubidas.resolve(nombreArchivo).normalize();
            Resource recurso = new UrlResource(archivo.toUri());
            if (recurso.exists() && recurso.isReadable()) {
                return recurso;
            } else {
                throw new RuntimeException("Archivo no encontrado o no legible: " + nombreArchivo);
            }
        } catch (MalformedURLException e) {
            throw new RuntimeException("URL inválida para el archivo: " + nombreArchivo, e);
        }
    }
}
