package com.example.order_service.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/** Only the gateway may call this service: every /api request must carry the shared internal key. */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
public class InternalKeyFilter extends OncePerRequestFilter {

    private final byte[] expected;

    public InternalKeyFilter(@Value("${internal.api-key:}") String key) {
        this.expected = key.getBytes(StandardCharsets.UTF_8);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (expected.length == 0) {
            response.sendError(503, "INTERNAL_API_KEY is not configured");
            return;
        }
        String given = request.getHeader("X-Internal-Key");
        if (given == null || !MessageDigest.isEqual(given.getBytes(StandardCharsets.UTF_8), expected)) {
            response.sendError(401, "Missing or wrong internal key");
            return;
        }
        chain.doFilter(request, response);
    }
}
