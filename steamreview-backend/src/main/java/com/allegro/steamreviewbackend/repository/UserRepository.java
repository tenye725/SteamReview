package com.allegro.steamreviewbackend.repository;

import com.allegro.steamreviewbackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    //회원 가입전 중복 확인용도
    //유저가 입력한 id와 이메일이 이미 중복된 것이지 확인
    boolean existsByUserId(String userId);
    boolean existsByEmail(String email);

    Optional<User> findByUserId(String userId);
    Optional<User> findByEmail(String email);
}
