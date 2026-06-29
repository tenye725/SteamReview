package com.allegro.steamreviewbackend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class VertexAiConfig {
    @Value("${vertex.apiKey}")
    private String apiKey;

    @Value("${vertex.url}")
    private String apiUrl;

    @Value("${vertex.model}")
    private String model;

    @Bean
    public RestClient vertexRestClient() {
        return RestClient.builder()
                .baseUrl(apiUrl + "/" + model + ":generateContent?key=" + apiKey)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }
}
