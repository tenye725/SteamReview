package com.allegro.steamreviewbackend.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    // 로그인 관련 에러 코드
    INVALID_ID(HttpStatus.UNAUTHORIZED,  "잘못된 ID입니다."),
    INVALID_PASSWORD(HttpStatus.UNAUTHORIZED,  "잘못된 비밀번호입니다."),
    DUPLICATED_ID(HttpStatus.CONFLICT, "이미 사용중인 ID입니다."),
    DUPLICATED_EMAIL(HttpStatus.CONFLICT, "이미 사용중인 이메일입니다."),
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "유저 정보를 찾을 수 없습니다."),
    INVALID_ACCESS(HttpStatus.UNAUTHORIZED, "잘못된 접근입니다."),
    INVALID_TOKEN(HttpStatus.UNAUTHORIZED, "잘못된 토큰 정보입니다."),
    INVALID_CODE(HttpStatus.UNAUTHORIZED, "잘못된 인증 코드입니다."),
    EMAIL_NOT_AUTHORIZED(HttpStatus.UNAUTHORIZED, "이메일 인증이 완료되지 않았습니다."),
    EMAIL_SEND_COOLDOWN(HttpStatus.TOO_MANY_REQUESTS, "인증번호는 1분에 한 번만 요청할 수 있습니다."),

    // 입력값 검증 에러 코드
    INVALID_INPUT(HttpStatus.BAD_REQUEST, "입력값이 올바르지 않습니다."),

    // 댓글 관련 에러 코드
    COMMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "댓글을 찾을 수 없습니다."),

    // API 관련 에러 코드
    STEAM_API_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Steam API를 불러오는 중 에러가 발생했습니다."),
    AI_API_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "AI를 불러오는 중 에러가 발생했습니다."),
    NO_SEARCH_CONTENT(HttpStatus.BAD_REQUEST, "검색어가 입력되지 않았습니다");



    private final HttpStatus status;
    private final String message;

    @Override
    public String toString() {
        return String.format("%s - %s", this.status, this.message);
    }
}
