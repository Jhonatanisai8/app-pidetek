package com.isai.backend.app.seguridad.controlador;

import com.isai.backend.app.seguridad.config.FiltroAutenticacionJwt;
import com.isai.backend.app.seguridad.modelo.Permiso;
import com.isai.backend.app.seguridad.modelo.Usuario;
import com.isai.backend.app.seguridad.repositorio.UsuarioRepository;
import com.isai.backend.app.seguridad.servicio.JwtService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public record LoginRequest(String correo, String password) {}
    public record PerfilUpdateRequest(String nombre, String correo, String passwordActual, String passwordNueva) {}

    @PostMapping("/login")
    public ResponseEntity<?> iniciarSesion(@RequestBody LoginRequest request) {
        if (request.correo() == null || request.password() == null) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "Correo y contraseña requeridos."));
        }

        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(request.correo().trim()).orElse(null);
        if (usuario == null || !Boolean.TRUE.equals(usuario.getActivo())
                || !passwordEncoder.matches(request.password(), usuario.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensaje", "Credenciales incorrectas."));
        }

        String token = jwtService.generarToken(usuario.getCorreo(), usuario.getRol().getNombre());

        ResponseCookie cookie = ResponseCookie.from(FiltroAutenticacionJwt.NOMBRE_COOKIE_JWT, token)
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(Duration.ofDays(1))
                .sameSite("Lax")
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(mapearUsuario(usuario));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> cerrarSesion() {
        ResponseCookie cookieVacia = ResponseCookie.from(FiltroAutenticacionJwt.NOMBRE_COOKIE_JWT, "")
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookieVacia.toString())
                .body(Map.of("mensaje", "Sesión cerrada correctamente."));
    }

    @GetMapping("/me")
    public ResponseEntity<?> obtenerUsuarioActual(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof Usuario usuario)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensaje", "No autenticado."));
        }
        return ResponseEntity.ok(mapearUsuario(usuario));
    }

    @PutMapping("/perfil")
    public ResponseEntity<?> actualizarPerfil(
            Authentication authentication,
            @RequestBody PerfilUpdateRequest request
    ) {
        if (authentication == null || !(authentication.getPrincipal() instanceof Usuario usuarioActual)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensaje", "No autenticado."));
        }

        Usuario usuario = usuarioRepository.findById(usuarioActual.getId())
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado."));

        if (request.nombre() == null || request.nombre().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "El nombre es obligatorio."));
        }
        if (request.correo() == null || request.correo().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "El correo es obligatorio."));
        }

        String nuevoCorreo = request.correo().trim();
        if (!usuario.getCorreo().equalsIgnoreCase(nuevoCorreo)
                && usuarioRepository.existsByCorreoIgnoreCase(nuevoCorreo)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("mensaje", "El correo ya está en uso por otro usuario."));
        }

        usuario.setNombre(request.nombre().trim());
        usuario.setCorreo(nuevoCorreo);

        if (request.passwordNueva() != null && !request.passwordNueva().isBlank()) {
            if (request.passwordActual() == null
                    || !passwordEncoder.matches(request.passwordActual(), usuario.getPassword())) {
                return ResponseEntity.badRequest()
                        .body(Map.of("mensaje", "La contraseña actual es incorrecta."));
            }
            if (request.passwordNueva().length() < 6) {
                return ResponseEntity.badRequest()
                        .body(Map.of("mensaje", "La nueva contraseña debe tener al menos 6 caracteres."));
            }
            usuario.setPassword(passwordEncoder.encode(request.passwordNueva()));
        }

        Usuario guardado = usuarioRepository.save(usuario);
        String nuevoToken = jwtService.generarToken(guardado.getCorreo(), guardado.getRol().getNombre());

        ResponseCookie cookie = ResponseCookie.from(FiltroAutenticacionJwt.NOMBRE_COOKIE_JWT, nuevoToken)
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(Duration.ofDays(1))
                .sameSite("Lax")
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(mapearUsuario(guardado));
    }

    private Map<String, Object> mapearUsuario(Usuario usuario) {
        return Map.of(
                "id", usuario.getId(),
                "nombre", usuario.getNombre(),
                "correo", usuario.getCorreo(),
                "rol", usuario.getRol().getNombre(),
                "permisos", usuario.getRol().getPermisos().stream().map(Permiso::getNombre).toList()
        );
    }
}
