package com.isai.backend.app.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * Habilita la ejecución de tareas en segundo plano (@Async), como la descarga
 * de archivos multimedia de WhatsApp.
 */
@Configuration
@EnableAsync
public class ConfiguracionAsincrona {
}
