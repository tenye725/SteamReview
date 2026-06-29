package com.allegro.steamreviewbackend.dto.game;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class GameRankingRes {
    private int rank;       //순위
    private Game game;      // 게임 정보
    private int score;      //조회 횟수
}
