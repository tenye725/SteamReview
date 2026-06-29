package com.allegro.steamreviewbackend.config;

import com.google.genai.Client;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;

@Configuration
public class AiStudioConfig {

    private static final Logger log = LoggerFactory.getLogger(AiStudioConfig.class);

    @Bean
    public Client googleGenAiClient(Environment env) {
        // 이 bean은 PropertySourcesPlaceholderConfigurer 등록 전(매우 이른 시점)에 생성되어
        // @Value("${...}")가 리터럴을 반환하므로 Environment.getProperty()로 직접 조회한다.
        String apiKey = env.getProperty("AI_STUDIO_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            apiKey = env.getProperty("spring.ai.google.genai.api-key");
        }
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("AI Studio API 키가 없습니다. AI_STUDIO_API_KEY 환경변수를 설정하세요.");
        }

        Client client = Client.builder()
                .apiKey(apiKey)
                .vertexAI(false)
                .build();

        String masked = apiKey.length() > 12 ? apiKey.substring(0, 12) + "..." : "***";
        log.info("Google GenAI Client 초기화 - apiKey={}, vertexAI 모드={} (기대값: false)", masked, client.vertexAI());
        return client;
    }
}
