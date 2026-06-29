package com.allegro.steamreviewbackend.service;

import com.allegro.steamreviewbackend.dto.review.AiSummaryRes;
import com.allegro.steamreviewbackend.dto.review.SteamReviews;
import com.allegro.steamreviewbackend.exception.ErrorCode;
import com.allegro.steamreviewbackend.exception.InternalServerException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class SteamReviewAiService {
    private final ObjectMapper objectMapper;
    private final SteamApiService steamApiService;
    private final GameRankingService gameRankingService;
    private final RedisTemplate<String, Object> objectRedisTemplate;

    private final AiStudioService aiStudioService;

    public AiSummaryRes getAiSummary(int gameId) {
        // 게임 상세 페이지에 진입할때만 호출하는 API이기 때문에 이 메서드를 1회 호출할 때마다
        // 게임 페이지의 조회수를 1 증가시킵니다.
        gameRankingService.incrementGameViewCount(gameId);

        // AI 요약 데이터를 Redis에 캐싱합니다.
        // Redis에 저장될 키 이름 ("game:summary:1245620')
        String redisKey = "game:summary:" + gameId;

        Object cached = objectRedisTemplate.opsForValue().get(redisKey);
        if (cached != null) {
            return objectMapper.convertValue(cached, AiSummaryRes.class);
        }

        SteamReviews rawReview = steamApiService.getReviews(gameId);

        try {
            String jsonInput = objectMapper.writeValueAsString(rawReview);

            String summary = aiStudioService.runAi(jsonInput);

            AiSummaryRes result = AiSummaryRes.builder()
                    .comment(summary)
                    .totalReviews(rawReview.totalReviews())
                    .totalPositive(rawReview.totalPositive())
                    .totalNegative(rawReview.totalNegative())
                    .overallReview(rawReview.reviewScore().getDescription())
                    .build();

            // 요약본을 24시간동안 캐싱한다.
            objectRedisTemplate.opsForValue().set(redisKey, result, 24, TimeUnit.HOURS);
            return result;

        } catch (Exception e) {
            throw new InternalServerException(ErrorCode.AI_API_ERROR);
        }
    }
}
