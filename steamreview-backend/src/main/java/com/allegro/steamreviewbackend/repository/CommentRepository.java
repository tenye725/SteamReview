package com.allegro.steamreviewbackend.repository;

import com.allegro.steamreviewbackend.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    // 특정 게임의 댓글 목록을 가져올 때 씀
    List<Comment> findByGameId(Long gameId);
    Optional<Comment> findByIdAndGameId(Long id, Long gameId);

    // User 객체 안의 userId를 기반으로 찾기
    List<Comment> findByUser_UserId(String userId);
}
