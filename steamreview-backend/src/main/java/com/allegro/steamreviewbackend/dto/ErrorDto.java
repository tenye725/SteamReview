package com.allegro.steamreviewbackend.dto;

import com.allegro.steamreviewbackend.exception.ErrorCode;
import lombok.Getter;

@Getter
public class ErrorDto {
    private final int status;
    private final String code;
    private final String message;

    public ErrorDto(ErrorCode errorCode) {
        this.status = errorCode.getStatus().value();
        this.message = errorCode.getMessage();
        this.code = errorCode.name();
    }

    // 검증 실패 등 동적인 메시지를 담아야 할 때 사용
    public ErrorDto(int status, String code, String message) {
        this.status = status;
        this.code = code;
        this.message = message;
    }
}
