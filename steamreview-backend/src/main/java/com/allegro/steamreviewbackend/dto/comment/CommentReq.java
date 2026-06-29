package com.allegro.steamreviewbackend.dto.comment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class CommentReq {
    @NotBlank(message = "댓글 내용을 입력해주세요.")
    @Size(max = 1000, message = "댓글은 1000자 이내로 작성해주세요.")
    private String content;

    @NotBlank(message = "게임 이름이 필요합니다.")
    @Size(max = 255, message = "게임 이름이 너무 깁니다.")
    private String gameName;
}
