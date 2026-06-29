package com.allegro.steamreviewbackend.dto.comment;

import java.time.LocalDateTime;

public record CommentRes(
        Long commentId,
        Long gameId,
        String userId,
        String username,
        String gameName,
        String content,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

        // 화면에서 댓글 정보 표기 시, updateAt이 createAt과 값이 같다면 작성 날짜에 createAt을 표기하고
        // 다를 경우 "수정됨"을 따로 표기하고 updateAt 날짜를 기준으로 표기 권장.
) {}
