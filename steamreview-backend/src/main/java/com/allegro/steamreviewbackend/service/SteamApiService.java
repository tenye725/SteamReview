package com.allegro.steamreviewbackend.service;

import com.allegro.steamreviewbackend.dto.review.Review;
import com.allegro.steamreviewbackend.dto.review.SteamReviews;
import com.allegro.steamreviewbackend.dto.game.Game;
import com.allegro.steamreviewbackend.exception.ErrorCode;
import com.allegro.steamreviewbackend.exception.InternalServerException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class SteamApiService {
    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate;
    private final RedisTemplate<String, Object> redisTemplate;

    public SteamReviews getReviews(int gameId) {
        // 1. 한국어 리뷰 조회
        SteamReviews koreanResult = fetchSteamReviews(gameId, "koreana", 100);
        List<Review> combinedReviews = new ArrayList<>(koreanResult.reviews());

        // 2. 한국어 리뷰가 부족하면 영어 리뷰로 보충
        if (combinedReviews.size() < 100) {
            SteamReviews englishResult = fetchSteamReviews(gameId, "english", 100 - combinedReviews.size());
            combinedReviews.addAll(englishResult.reviews());
        }

        // 통계는 한국어 기준 사용 (UI 노출용)
        return new SteamReviews(
                koreanResult.reviewScore(),
                koreanResult.totalPositive(),
                koreanResult.totalNegative(),
                koreanResult.totalReviews(),
                combinedReviews
        );
    }

    /// 스팀 API를 활용해서 리뷰 데이터를 가져옵니다.
    private SteamReviews fetchSteamReviews(int gameId, String lang, int reviewCount) {
        URI uri = UriComponentsBuilder.fromUriString("https://store.steampowered.com/appreviews/" + gameId + "/")
                .queryParam("json", 1)
                .queryParam("language", lang)
                .queryParam("purchase_type", "all")
                .queryParam("review_type", "all")
                .queryParam("filter", "all")
                .queryParam("num_per_page", reviewCount)
                .build()
                .encode(StandardCharsets.UTF_8)
                .toUri();

        String response = restTemplate.getForObject(uri, String.class);
        if (response == null) throw new InternalServerException(ErrorCode.STEAM_API_ERROR);

        try {
            JsonNode jsonNode = objectMapper.readTree(response);
            List<Review> reviews = new ArrayList<>();

            int reviewScore = jsonNode.path("query_summary").path("review_score").asInt();
            int totalPositive = jsonNode.path("query_summary").path("total_positive").asInt();
            int totalNegative = jsonNode.path("query_summary").path("total_negative").asInt();
            int totalReviews = jsonNode.path("query_summary").path("total_reviews").asInt();

            JsonNode reviewsNode = jsonNode.path("reviews");

            if (reviewsNode.isArray()) {
                for (JsonNode review : reviewsNode) {
                    reviews.add(Review.builder()
                            .recommend(review.path("voted_up").asBoolean())
                            .weight(review.path("weighted_vote_score").asDouble())
                            .content(review.path("review").asText())
                            .build());
                }
            }

            return new SteamReviews(reviewScore, totalPositive, totalNegative, totalReviews, reviews);
        } catch (Exception e) {
            throw new InternalServerException(ErrorCode.STEAM_API_ERROR);
        }
    }

    /// Steam API를 호출하여 게임의 세부 정보를 가져오는 기능
    public Game getGameInfo(int gameId) {
        // 게임의 세부 정보를 Redis에 캐싱
        String cacheKey = "game:info:" + gameId;
        Object cachedObject = redisTemplate.opsForValue().get(cacheKey);
        Game cachedGame = null;

        // LinkedHashMap(Map) 객체을 Game 객체로 안전하게 변환
        if (cachedObject != null) {
            cachedGame = objectMapper.convertValue(cachedObject, Game.class);
        }

        // 캐시 결과가 있을 경우 결과값 반환
        if (cachedGame != null) {
            return cachedGame;
        }

        try {
            String url = "https://store.steampowered.com/api/appdetails?appids=" + gameId + "&l=korean";
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);

            JsonNode rootNode = objectMapper.readTree(response.getBody());
            JsonNode appNode = rootNode.path(String.valueOf(gameId));

            if (!appNode.path("success").asBoolean()) {
                throw new InternalServerException(ErrorCode.STEAM_API_ERROR);
            }

            // 더 화질이 좋은 header_image를 우선적으로 가져오고, 값이 없으면 capsule_image를 대신해서 가져온다.
            String headerImageUrl = appNode.path("data").path("header_image").asText();
            String logoImageUrl = appNode.path("data").path("capsule_image").asText();

            Game game = new Game(
                    appNode.path("data").path("name").asText(),
                    logoImageUrl,
                    headerImageUrl);
            // 캐시 저장 (7일)
            redisTemplate.opsForValue().set(cacheKey, game, 7, TimeUnit.DAYS);

            return game;
        } catch (Exception e) {
            throw new InternalServerException(ErrorCode.STEAM_API_ERROR);
        }
    }

    /// 검색어를 입력하면 스팀 api를 통해 게임을 검색하고 결과를 Game 객체 리스트로 반환합니다.
    public List<Game> getGames(String term) {
        if (term.isEmpty()) {
            throw new InternalServerException(ErrorCode.NO_SEARCH_CONTENT);
        }

        URI uri = UriComponentsBuilder.fromUriString("https://store.steampowered.com/search/results/")
                .queryParam("json", 1)
                .queryParam("l", "koreana")
                .queryParam("cc", "kr")
                .queryParam("term", term)
                .queryParam("category1", "998,21")
                .queryParam("count", 100)
                .build()
                .encode(StandardCharsets.UTF_8)
                .toUri();

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36");
            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<String> gameResponse = restTemplate.exchange(uri, HttpMethod.GET, entity, String.class);
            JsonNode gameRoot = objectMapper.readTree(gameResponse.getBody());
            JsonNode gameItemsNode = gameRoot.path("items");

            List<Game> allGames = new ArrayList<>();
            for (JsonNode item : gameItemsNode) {
                String name = item.path("name").asText();
                String rawLogoUrl = item.path("logo").asText();
                Game game = new Game(name, rawLogoUrl);
                    allGames.add(game);
            }

            return allGames;

        } catch (Exception e) {
            throw new InternalServerException(ErrorCode.STEAM_API_ERROR);
        }
    }
}