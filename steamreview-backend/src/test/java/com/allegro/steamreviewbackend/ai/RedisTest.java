package com.allegro.steamreviewbackend.ai;

import com.allegro.steamreviewbackend.SteamreviewBackendApplication;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.core.RedisTemplate;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(classes = SteamreviewBackendApplication.class)
class RedisTest {

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    @Test
    @DisplayName("Redis 연결 상태 및 데이터 정적 저장/조회 검증")
    void testRedisConnectionAndStorage() {
        // given
        String key = "test:game:summary";
        String value = "스팀 리뷰 AI 요약본 테스트 데이터.";

        redisTemplate.opsForValue().set(key, value);
        String cachedValue = (String) redisTemplate.opsForValue().get(key);

        // then
        System.out.println("=========================================");
        System.out.println("Redis에서 꺼내온 데이터: " + cachedValue);
        System.out.println("=========================================");

        assertThat(cachedValue).isEqualTo(value);

        // 테스트 파편 제거
        redisTemplate.delete(key);
    }
}