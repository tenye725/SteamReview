package com.allegro.steamreviewbackend.security;

import com.allegro.steamreviewbackend.dto.ErrorDto;
import com.allegro.steamreviewbackend.exception.ErrorCode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtToken jwtToken; // 토큰 검증 로직이 담긴 클래스
    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        if ("/api/users/logout".equals(request.getRequestURI())) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = request.getHeader("Authorization");

        if (token != null && token.startsWith("Bearer ")) {  // 여기서 헤더에서 토큰을 꺼내서 "Bearer "를 잘라낸다.
            String jwt = token.substring(7);
            String userId = jwtToken.getUserIdFromToken(jwt);

            if(userId != null) {
                String redisKey= "jwt:blacklist:" + jwt;

                // 필터에서 던진 예외는 GlobalExceptionHandler가 잡지 못하므로(DispatcherServlet 이전 단계)
                // 응답 바디에 직접 에러 JSON을 써주고 체인을 중단한다.
                if (redisTemplate.hasKey(redisKey)) {
                    sendErrorResponse(response, ErrorCode.INVALID_TOKEN);
                    return;
                }

                var auth = new UsernamePasswordAuthenticationToken(userId, null,
                        List.of(new SimpleGrantedAuthority("ROLE_USER")));
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }
        filterChain.doFilter(request, response);
    }

    // GlobalExceptionHandler가 반환하는 것과 동일한 형태의 에러 JSON을 직접 작성한다.
    private void sendErrorResponse(HttpServletResponse response, ErrorCode errorCode) throws IOException {
        response.setStatus(errorCode.getStatus().value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write(objectMapper.writeValueAsString(new ErrorDto(errorCode)));
    }
}