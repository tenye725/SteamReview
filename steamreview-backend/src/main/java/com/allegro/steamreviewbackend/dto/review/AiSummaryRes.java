package com.allegro.steamreviewbackend.dto.review;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AiSummaryRes {
    private String comment;
    private String overallReview;
    private int totalPositive;
    private int totalNegative;
    private int totalReviews;
}
