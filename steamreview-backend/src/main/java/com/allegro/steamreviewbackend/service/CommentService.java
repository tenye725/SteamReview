package com.allegro.steamreviewbackend.service;

import com.allegro.steamreviewbackend.dto.comment.CommentReq;
import com.allegro.steamreviewbackend.dto.comment.CommentRes;
import com.allegro.steamreviewbackend.entity.Comment;
import com.allegro.steamreviewbackend.entity.User;
import com.allegro.steamreviewbackend.exception.AuthException;
import com.allegro.steamreviewbackend.exception.CommentException;
import com.allegro.steamreviewbackend.exception.ErrorCode;
import com.allegro.steamreviewbackend.repository.CommentRepository;
import com.allegro.steamreviewbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CommentService {
    private final CommentRepository commentRepository;
    private final UserRepository userRepository;

    /// 새로운 댓글을 추가합니다.
    @Transactional
    public void createComment(String userId, Long gameId, CommentReq req) {
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new AuthException(ErrorCode.USER_NOT_FOUND));

        Comment comment = Comment.builder()
                .user(user)
                .gameId(gameId)
                .content(req.getContent())
                .gameName(req.getGameName())
                .build();

        commentRepository.save(comment);
    }

    /// 본인 확인 과정을 마친 후 댓글을 수정합니다.
    @Transactional
    public void updateComment(Long commentId, Long gameId, String userId, CommentReq req) {
        Comment comment = commentRepository.findByIdAndGameId(commentId, gameId)
                .orElseThrow(() -> new CommentException(ErrorCode.COMMENT_NOT_FOUND));

        // 댓글 작성자의 ID와 현재 로그인한 유저의 ID 비교
        if(!comment.getUser().getUserId().equals(userId)) {
            throw new AuthException(ErrorCode.INVALID_ACCESS);
        }
        comment.updateContent(req.getContent(), req.getGameName());
    }

    /// 본인 확인 과정을 마친 후 댓글을 삭제합니다.
    @Transactional
    public void deleteComment(Long commentId, Long gameId, String userId) {
        Comment comment = commentRepository.findByIdAndGameId(commentId, gameId)
                .orElseThrow(() -> new CommentException(ErrorCode.COMMENT_NOT_FOUND));

        if(!comment.getUser().getUserId().equals(userId)) {
            throw new AuthException(ErrorCode.INVALID_ACCESS);
        }
        commentRepository.delete(comment);
    }

    /// 게임 id를 통해 특정 게임에 달린 댓글을 조회합니다.
    public List<CommentRes> getCommentsByGameId(Long gameId) {
        return commentRepository.findByGameId(gameId).stream()
                .map(comment -> new CommentRes(
                        comment.getId(),
                        comment.getGameId(),
                        comment.getUser().getUserId(),
                        comment.getUser().getName(),
                        comment.getGameName(),
                        comment.getContent(),
                        comment.getCreatedAt(),
                        comment.getUpdatedAt()
                )).collect(Collectors.toList());
    }

    /// 내가 작성한 댓글을 조회합니다.
    public List<CommentRes> getMyComments(String userId) {
        return commentRepository.findByUser_UserId(userId).stream()
                .map(comment -> new CommentRes(
                        comment.getId(),
                        comment.getGameId(),
                        comment.getUser().getUserId(),
                        comment.getUser().getName(),
                        comment.getGameName(),
                        comment.getContent(),
                        comment.getCreatedAt(),
                        comment.getUpdatedAt()
                )).collect(Collectors.toList());
    }
}