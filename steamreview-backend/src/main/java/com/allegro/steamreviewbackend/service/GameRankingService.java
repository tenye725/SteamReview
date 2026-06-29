package com.allegro.steamreviewbackend.service;

import com.allegro.steamreviewbackend.dto.game.GameRankingRes;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class GameRankingService {
    private final SteamApiService steamApiService;
    private final RedisTemplate<String, Object> objectRedisTemplate;
    private static final String RANKING_KEY = "game:ranking"; // Redis에 저장될 랭킹 키

    /// 특정 게임의 조회수 1 증가
    public void incrementGameViewCount(int gameId) {
        String gameIdKey = String.valueOf(gameId);
        objectRedisTemplate.opsForZSet().incrementScore(RANKING_KEY, gameIdKey, 1);
    }

    /// 특정 게임의 조회수 반환
    public int getGameViewCount(int gameId) {
        String gameIdKey = String.valueOf(gameId);
        Double score = objectRedisTemplate.opsForZSet().score(RANKING_KEY, gameIdKey);
        return score != null ? score.intValue() : 0;
    }

    /// 조회수 기준 상위 10개 게임 반환
    public List<GameRankingRes> getTop10Games() {
        // score가 높은 순으로 0위부터 9위까지 가져옴
        Set<ZSetOperations.TypedTuple<Object>> topGames =
                objectRedisTemplate.opsForZSet().reverseRangeWithScores(RANKING_KEY, 0, 9);

        List<GameRankingRes> rankingList = new ArrayList<>();
        if (topGames == null || topGames.isEmpty()) {
            // 랭킹 정보가 없을 경우 빈 리스트를 반환합니다.
            return rankingList;
        }

        int rank = 1;
        for (ZSetOperations.TypedTuple<Object> tuple : topGames) {
            int gameId = Integer.parseInt(Objects.requireNonNull(tuple.getValue()).toString());        // 게임 id 값을 가져옵니다.
            int score = Objects.requireNonNull(tuple.getScore()).intValue();    // 순위값을 가져옵니다.
            rankingList.add(new GameRankingRes(rank++, steamApiService.getGameInfo(gameId), score));
        }
        return rankingList;
    }

    /// 매주 월요일 00시 랭킹 초기화 spring 스케쥴러
    /// Cron 표현식: 초 분 시 일 월 요일
    @Scheduled(cron = "0 0 0 * * MON", zone = "Asia/Seoul")
    public void resetWeeklyRanking() {
        objectRedisTemplate.delete(RANKING_KEY);
    }
}