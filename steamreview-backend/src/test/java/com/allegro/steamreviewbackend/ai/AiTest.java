package com.allegro.steamreviewbackend.ai;

import com.allegro.steamreviewbackend.SteamreviewBackendApplication;
import com.allegro.steamreviewbackend.service.SteamReviewAiService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(classes = SteamreviewBackendApplication.class)
public class AiTest {
    @Autowired
    private SteamReviewAiService steamReviewAiService;

    @Test
    public void test() {
        System.out.println(steamReviewAiService.getAiSummary(3513350));
    }
}
