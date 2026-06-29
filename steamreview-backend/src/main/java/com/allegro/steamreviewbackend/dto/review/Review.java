package com.allegro.steamreviewbackend.dto.review;

import lombok.Builder;
import lombok.Getter;
import lombok.ToString;

@Getter
@Builder
@ToString
public class Review {
    private boolean recommend;
    private double weight;
    private String content;
}
