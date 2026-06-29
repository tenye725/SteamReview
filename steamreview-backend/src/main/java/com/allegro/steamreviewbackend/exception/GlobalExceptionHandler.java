package com.allegro.steamreviewbackend.exception;

import com.allegro.steamreviewbackend.dto.ErrorDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // 로그인 관련 에러 발생
    @ExceptionHandler(AuthException.class)
    public ResponseEntity<ErrorDto> handleAuthException(AuthException e) {
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(new ErrorDto(e.getErrorCode()));
    }

    // 댓글 관련 에러 발생
    @ExceptionHandler(CommentException.class)
    public ResponseEntity<ErrorDto> handleAuthException(CommentException e) {
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(new ErrorDto(e.getErrorCode()));
    }

    // 기타 서버 에러 발생
    @ExceptionHandler(InternalServerException.class)
    public ResponseEntity<ErrorDto> handleAuthException(InternalServerException e) {
        return ResponseEntity.status(e.getErrorCode().getStatus()).body(new ErrorDto(e.getErrorCode()));
    }

    // 요청 본문 검증(@Valid) 실패 처리
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorDto> handleValidationException(MethodArgumentNotValidException e) {
        // 첫 번째 필드 에러 메시지를 우선 노출 (없으면 기본 메시지)
        String message = e.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(FieldError::getDefaultMessage)
                .orElse(ErrorCode.INVALID_INPUT.getMessage());

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorDto(HttpStatus.BAD_REQUEST.value(), ErrorCode.INVALID_INPUT.name(), message));
    }

    // 예상치 못한 모든 서버 오류 처리
    @ExceptionHandler(Exception.class) //500
    public ResponseEntity<String> handleGeneralException(Exception e) {
        log.error(e.getMessage(), e);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("서버 내부 오류가 발생했습니다.");
    }
}
