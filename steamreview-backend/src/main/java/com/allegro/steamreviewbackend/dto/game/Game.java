package com.allegro.steamreviewbackend.dto.game;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Getter
public class Game {
    private final int appId;
    private final String title;
    private final String logoUrl;
    private final String headerUrl;

    public Game(String title, String logoUrl) {
        this.title = title;
        this.appId = extractAppId(logoUrl);
        this.logoUrl = buildUrl(logoUrl, "capsule_231x87");
        this.headerUrl = buildUrl(logoUrl, "header");
    }

    public Game(String title, String logoUrl, String headerUrl) {
        this.appId = extractAppId(logoUrl);
        this.title = title;
        this.logoUrl = logoUrl;
        this.headerUrl = headerUrl;
    }

    // 역직렬화 전용
    @JsonCreator
    public Game(
            @JsonProperty("appId") int appId,
            @JsonProperty("title") String title,
            @JsonProperty("logoUrl") String logoUrl,
            @JsonProperty("headerUrl") String headerUrl) {
        this.appId = appId;
        this.title = title;
        this.logoUrl = logoUrl;
        this.headerUrl = headerUrl;
    }

    /// 로고 url에서 게임 Id 추출
    private int extractAppId(String logoUrl) {
        if (logoUrl == null || logoUrl.isBlank()) return 0;

        // 정규식: "apps/" 다음에 오는 숫자(\d+) 부분을 찾음
        Pattern pattern = Pattern.compile("/apps/(\\d+)/");
        Matcher matcher = pattern.matcher(logoUrl);

        if (matcher.find()) {
            // 찾은 숫자 문자열을 Integer 타입으로 변환
            return Integer.parseInt(matcher.group(1));
        }
        return 0; // ID를 찾지 못한 경우
    }

    private String buildUrl(String logoUrl, String filename) {
        if (logoUrl == null || logoUrl.isBlank()) return null;

        return logoUrl
                .replaceAll("\\?.*$", "")            // 쿼리 제거
                .replaceAll("capsule_sm_120|capsule_231x87", filename);
    }
}
