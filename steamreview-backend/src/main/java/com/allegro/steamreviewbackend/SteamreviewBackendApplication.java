package com.allegro.steamreviewbackend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableJpaAuditing  // JPA 감사(Auditing) 활성화를 위해 필요
@EnableScheduling   // @Scheduled(주간 랭킹 초기화) 동작을 위해 필요
@SpringBootApplication
public class SteamreviewBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(SteamreviewBackendApplication.class, args);
    }
}
