package com.allegro.steamreviewbackend.dto.review;

import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

import java.util.Arrays;

@Getter
public enum ReviewScore {
    NO_REVIEWS(0, "리뷰 없음"),
    OVERWHELMING_NEGATIVE(1, "압도적으로 부정적"),
    MOSTLY_NEGATIVE(2, "매우 부정적"),
    NEGATIVE(3, "부정적"),
    SOMEWHAT_NEGATIVE(4, "대체로 부정적"),
    MIXED(5, "복합적"),
    MOSTLY_POSITIVE(6, "대체로 긍정적"),
    POSITIVE(7, "긍정적"),
    VERY_POSITIVE(8, "매우 긍정적"),
    OVERWHELMING_POSITIVE(9, "압도적으로 긍정적");

    private final int score;

    @JsonValue
    private final String description;

    ReviewScore(int score, String description) {
        this.score = score;
        this.description = description;
    }

    public static ReviewScore from(int score) {

        if(score == 0) return NO_REVIEWS;

        return Arrays.stream(values())
                .filter(r -> r.score == score)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("알 수 없는 리뷰 점수: " + score));
    }
}
