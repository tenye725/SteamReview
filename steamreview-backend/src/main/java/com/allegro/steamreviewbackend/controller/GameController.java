package com.allegro.steamreviewbackend.controller;

import com.allegro.steamreviewbackend.dto.game.Game;
import com.allegro.steamreviewbackend.dto.game.GameDetail;
import com.allegro.steamreviewbackend.dto.game.GameRankingRes;
import com.allegro.steamreviewbackend.dto.review.AiSummaryRes;
import com.allegro.steamreviewbackend.service.GameRankingService;
import com.allegro.steamreviewbackend.service.SteamApiService;
import com.allegro.steamreviewbackend.service.SteamReviewAiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RequestMapping("/api/games")
@RestController
public class GameController {
    private final SteamApiService steamApiService;
    private final GameRankingService gameRankingService;
    private final SteamReviewAiService steamReviewAiService;

    // AI 요약 리포트 가져오기
    @GetMapping("/{gameId}/ai-summary")
    public ResponseEntity<AiSummaryRes> getGameSummary(@PathVariable int gameId) {
        return ResponseEntity.ok(steamReviewAiService.getAiSummary(gameId));
    }

    // 게임 검색 API
    @GetMapping("/search")
    public ResponseEntity<List<Game>> searchGames(@RequestParam String term) {
        return ResponseEntity.ok(steamApiService.getGames(term));
    }

    // 게임 세부정보를 가져오는 API
    @GetMapping("{gameId}/detail")
    public ResponseEntity<GameDetail> getGameDetails(@PathVariable int gameId) {
        int count = gameRankingService.getGameViewCount(gameId);
        Game game = steamApiService.getGameInfo(gameId);
        return ResponseEntity.ok(
                GameDetail.builder()
                        .game(game)
                        .count(count)
                        .build());
    }

    // 인기 게임 랭킹 조회 Top 10
    @GetMapping("/ranking")
    public ResponseEntity<List<GameRankingRes>> getRanking() {
        List<GameRankingRes> top10Games = gameRankingService.getTop10Games();
        return ResponseEntity.ok(top10Games);
    }
}