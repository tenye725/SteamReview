package com.allegro.steamreviewbackend.controller;

import com.allegro.steamreviewbackend.dto.comment.CommentReq;
import com.allegro.steamreviewbackend.dto.comment.CommentRes;
import com.allegro.steamreviewbackend.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RequestMapping("/api/games")
@RestController
public class CommentController {
    private final CommentService commentService;

    // 댓글 작성
    @PostMapping("/{gameId}/reviews")
    public ResponseEntity<?> createComment(
            @PathVariable Long gameId,
            @Valid @RequestBody CommentReq req,
            @AuthenticationPrincipal String userId) {

        commentService.createComment(userId, gameId, req);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    // 댓글 수정
    @PutMapping("/{gameId}/reviews/{reviewId}")
    public ResponseEntity<?> updateComment(
            @PathVariable Long gameId,
            @PathVariable Long reviewId,
            @Valid @RequestBody CommentReq req,
            @AuthenticationPrincipal String userId) {
        commentService.updateComment(reviewId, gameId, userId, req);
        return ResponseEntity.ok().build();
    }

    // 댓글 삭제
    @DeleteMapping("/{gameId}/reviews/{reviewId}")
    public ResponseEntity<?> deleteComment(
            @PathVariable Long gameId,
            @PathVariable Long reviewId,
            @AuthenticationPrincipal String userId) {

        commentService.deleteComment(reviewId, gameId, userId);
        return ResponseEntity.noContent().build();
    }

    // 댓글 불러오기(게임Id)
    @GetMapping("/{gameId}/reviews")
    public ResponseEntity<List<CommentRes>> getComments(@PathVariable Long gameId) {
        return ResponseEntity.ok(commentService.getCommentsByGameId(gameId));
    }
}
