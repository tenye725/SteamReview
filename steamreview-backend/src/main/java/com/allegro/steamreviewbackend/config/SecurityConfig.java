package com.allegro.steamreviewbackend.config;

import com.allegro.steamreviewbackend.security.JwtAuthenticationFilter;
import com.allegro.steamreviewbackend.security.JwtToken;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;


@Configuration
@EnableMethodSecurity
@EnableWebSecurity
public class SecurityConfig {

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(); //패스워드 해시처리
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtToken jwtToken, RedisTemplate<String, String> strRedisTemplate, ObjectMapper objectMapper) throws Exception {
        http.csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(new JwtAuthenticationFilter(jwtToken, strRedisTemplate, objectMapper), UsernamePasswordAuthenticationFilter.class)
                .authorizeHttpRequests(auth -> auth
                        // 누구나 접근 가능한 공개 API (가입, 로그인, 랭킹, AI요약, 게임검색)`
                        .requestMatchers(
                                //로그인, 로그아웃 및 회원가입
                                "/api/users/signup",
                                "/api/users/login",
                                "/api/users/logout",
                                //회원가입시 이메일 인증용
                                "/api/users/send-code",
                                "/api/users/verify-code",
                                //아이디 중복 확인
                                "/api/users/check-id",
                                //Ai 리뷰 요약
                                "/api/games/*/ai-summary",
                                //검색, 상세정보 조회, 랭킹
                                "/api/games/search",
                                "/api/games/*/detail",
                                "/api/games/ranking",
                                //서버 상태 체크
                                "/actuator/health"
                        ).permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/games/*/reviews").permitAll()
                        .anyRequest().authenticated())   // 그 외의 모든 요청(내 정보 수정, 탈퇴, 댓글 작성/수정/삭제)은 인증 필요
                .cors(cors -> cors.configurationSource(request -> {
                    var corsConfiguration = new CorsConfiguration();
                    corsConfiguration.setAllowedOrigins(List.of(allowedOrigins.split(",")));
                    corsConfiguration.setAllowedMethods(java.util.List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
                    corsConfiguration.setAllowedHeaders(java.util.List.of("*"));
                    return corsConfiguration;
                }))
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable);

        return http.build();
    }
}
