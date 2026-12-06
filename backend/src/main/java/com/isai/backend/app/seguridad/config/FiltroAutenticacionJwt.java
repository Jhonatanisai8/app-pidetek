package com.isai.backend.app.seguridad.config;

import com.isai.backend.app.seguridad.modelo.Usuario;
import com.isai.backend.app.seguridad.repositorio.UsuarioRepository;
import com.isai.backend.app.seguridad.servicio.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Component
public class FiltroAutenticacionJwt extends OncePerRequestFilter {

    public static final String NOMBRE_COOKIE_JWT = "pidetek_token";

    private final JwtService jwtService;
    private final UsuarioRepository usuarioRepository;

    public FiltroAutenticacionJwt(JwtService jwtService, UsuarioRepository usuarioRepository) {
        this.jwtService = jwtService;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String token = extraerTokenDeCookie(request);

        if (token != null && jwtService.esTokenValido(token)
                && SecurityContextHolder.getContext().getAuthentication() == null) {
            String correo = jwtService.extraerCorreo(token);
            Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(correo).orElse(null);

            if (usuario != null && Boolean.TRUE.equals(usuario.getActivo())) {
                List<SimpleGrantedAuthority> autoridades = new ArrayList<>();
                autoridades.add(new SimpleGrantedAuthority("ROLE_" + usuario.getRol().getNombre()));
                usuario.getRol().getPermisos().forEach(p ->
                        autoridades.add(new SimpleGrantedAuthority(p.getNombre()))
                );

                UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                        usuario, null, autoridades
                );
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }

        filterChain.doFilter(request, response);
    }

    private String extraerTokenDeCookie(HttpServletRequest request) {
        if (request.getCookies() == null) {
            return null;
        }
        for (Cookie cookie : request.getCookies()) {
            if (NOMBRE_COOKIE_JWT.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }
}
