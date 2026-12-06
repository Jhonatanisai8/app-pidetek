package com.isai.backend.app.mensajeria.servicio.impl;

import com.isai.backend.app.mensajeria.modelo.Contacto;
import com.isai.backend.app.mensajeria.repositorio.ContactoRepository;
import com.isai.backend.app.mensajeria.servicio.ContactoService;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
public class ContactoServiceImpl implements ContactoService {

    private final ContactoRepository contactoRepository;

    public ContactoServiceImpl(ContactoRepository contactoRepository) {
        this.contactoRepository = contactoRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Contacto> listarTodos() {
        return contactoRepository.findAll().stream()
                .filter(c -> c.getJid() != null && !c.getJid().contains("desconocido"))
                .toList();
    }

    @Override
    @Transactional
    public Contacto crearContacto(String nombre, String numeroTelefono) {
        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("El nombre del contacto es obligatorio.");
        }
        if (numeroTelefono == null || numeroTelefono.isBlank()) {
            throw new IllegalArgumentException("El número de teléfono es obligatorio.");
        }

        String telefonoLimpio = numeroTelefono.replaceAll("[^0-9]", "");
        if (telefonoLimpio.isEmpty()) {
            throw new IllegalArgumentException("Ingresa un número de teléfono válido.");
        }

        String jid = telefonoLimpio + "@s.whatsapp.net";
        if (contactoRepository.findByJid(jid).isPresent()) {
            throw new IllegalStateException("Ya existe un contacto con ese número.");
        }

        Contacto nuevo = Contacto.builder()
                .nombre(nombre.trim())
                .numeroTelefono(telefonoLimpio)
                .jid(jid)
                .build();

        return contactoRepository.save(nuevo);
    }

    @Override
    @Transactional
    public Contacto actualizarNombre(Long id, String nombre) {
        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("El nombre del contacto es obligatorio.");
        }

        Contacto contacto = contactoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Contacto no encontrado con ID: " + id));

        contacto.setNombre(nombre.trim());
        return contactoRepository.save(contacto);
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportarExcel() throws IOException {
        List<Contacto> contactos = listarTodos();

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet hoja = workbook.createSheet("Contactos");

            CellStyle estiloCabecera = workbook.createCellStyle();
            Font fuenteCabecera = workbook.createFont();
            fuenteCabecera.setBold(true);
            estiloCabecera.setFont(fuenteCabecera);

            String[] columnas = {"ID", "Nombre / Usuario", "Teléfono", "JID WhatsApp"};
            Row filaCabecera = hoja.createRow(0);
            for (int i = 0; i < columnas.length; i++) {
                Cell celda = filaCabecera.createCell(i);
                celda.setCellValue(columnas[i]);
                celda.setCellStyle(estiloCabecera);
            }

            int filaIdx = 1;
            for (Contacto c : contactos) {
                Row fila = hoja.createRow(filaIdx++);
                fila.createCell(0).setCellValue(c.getId() != null ? c.getId() : 0);
                fila.createCell(1).setCellValue(c.getNombre() != null ? c.getNombre() : "");
                fila.createCell(2).setCellValue(c.getNumeroTelefono() != null ? "+" + c.getNumeroTelefono() : "");
                fila.createCell(3).setCellValue(c.getJid() != null ? c.getJid() : "");
            }

            for (int i = 0; i < columnas.length; i++) {
                hoja.autoSizeColumn(i);
            }

            workbook.write(out);
            return out.toByteArray();
        }
    }
}
