package com.allegro.steamreviewbackend.dto.review;

import java.util.List;

public record SteamReviews(ReviewScore reviewScore, int totalPositive, int totalNegative,
                           int totalReviews, List<Review> reviews) {
    public SteamReviews(
            int reviewScore,
            int totalPositive,
            int totalNegative,
            int totalReviews,
            List<Review> reviews) {
        this(ReviewScore.from(reviewScore), totalPositive, totalNegative, totalReviews, reviews);
    }
}
