package com.allegro.steamreviewbackend.dto.game;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class GameDetail {
    private Game game;
    private int count;
}
