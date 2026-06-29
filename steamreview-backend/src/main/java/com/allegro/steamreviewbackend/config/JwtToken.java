package com.allegro.steamreviewbackend.config;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.UUID;

@Component
public class JwtToken {
    @Value("${jwt.secret-key}")
    private String secretKeyStr;

    private SecretKey secretKey;

    @PostConstruct
    public void init() {
        this.secretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secretKeyStr));
    }

    public String createToken(String userId) {
        Date now = new Date();
        long expiration = 1000 * 60 * 60 * 24;      // 만료 시간: 24시간
        Date validity = new Date(now.getTime() + expiration);

        return Jwts.builder()
                .subject(userId) // 토큰 주인의 ID 장착
                .issuedAt(now)   // 발행 시간
                .expiration(validity) // 만료 시간
                .signWith(secretKey)  // 암호화 키로 서명
                .compact(); // 최종 String 토큰으로 변환
    }

    // 토큰 안에 있는 userId 추출
    public String getUserIdFromToken(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload()
                    .getSubject();
        } catch (Exception e) {
            return null;
        }
    }

    //토큰의 남은 시간을 계산함
    public Long getExpiration(String token) {
        try {
            Date expiration = Jwts.parser()
                    .verifyWith(secretKey)  //
                    .build()
                    .parseSignedClaims(token)
                    .getPayload()
                    .getExpiration();
            return expiration.getTime();
        }catch (Exception e) {
            return 0L;
        }
    }
}