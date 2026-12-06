package com.isai.backend.app.seguridad.config;

import com.isai.backend.app.seguridad.modelo.Permiso;
import com.isai.backend.app.seguridad.modelo.Rol;
import com.isai.backend.app.seguridad.modelo.Usuario;
import com.isai.backend.app.seguridad.repositorio.PermisoRepository;
import com.isai.backend.app.seguridad.repositorio.RolRepository;
import com.isai.backend.app.seguridad.repositorio.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
public class InicializadorSeguridad implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(InicializadorSeguridad.class);

    private final PermisoRepository permisoRepository;
    private final RolRepository rolRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public InicializadorSeguridad(
            PermisoRepository permisoRepository,
            RolRepository rolRepository,
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.permisoRepository = permisoRepository;
        this.rolRepository = rolRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        Permiso crear = crearPermisoSiNoExiste("CREAR", "Permiso para crear registros");
        Permiso leer = crearPermisoSiNoExiste("LEER", "Permiso para consultar registros");
        Permiso actualizar = crearPermisoSiNoExiste("ACTUALIZAR", "Permiso para modificar registros");
        Permiso eliminar = crearPermisoSiNoExiste("ELIMINAR", "Permiso para eliminar registros");

        Rol rolAdmin = rolRepository.findByNombre("ADMIN")
                .orElseGet(() -> rolRepository.save(new Rol(
                        "ADMIN",
                        "Administrador con acceso total CRUD",
                        Set.of(crear, leer, actualizar, eliminar)
                )));

        rolRepository.findByNombre("USER")
                .orElseGet(() -> rolRepository.save(new Rol(
                        "USER",
                        "Usuario estándar con permiso de lectura",
                        Set.of(leer)
                )));

        String correoAdmin = "admin@pedidoflow.pe";
        if (!usuarioRepository.existsByCorreoIgnoreCase(correoAdmin)) {
            Usuario admin = new Usuario();
            admin.setNombre("Admin Emprendedor");
            admin.setCorreo(correoAdmin);
            admin.setPassword(passwordEncoder.encode("Admin123*"));
            admin.setRol(rolAdmin);
            admin.setActivo(true);
            usuarioRepository.save(admin);
            log.info("🔐 Usuario administrador inicial creado: {} (contraseña: Admin123*)", correoAdmin);
        }
    }

    private Permiso crearPermisoSiNoExiste(String nombre, String descripcion) {
        return permisoRepository.findByNombre(nombre)
                .orElseGet(() -> permisoRepository.save(new Permiso(nombre, descripcion)));
    }
}
