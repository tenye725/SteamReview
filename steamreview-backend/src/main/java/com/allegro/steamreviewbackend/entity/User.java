package com.allegro.steamreviewbackend.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // 시스템 내부에서 식별하기 위해서 존재하는 user의 고유번호

    @Column(name = "user_id", nullable = false, unique = true, length = 100)
    private String userId; // 로그인용 ID

    @Column(nullable = false, length = 255)
    private String password; // user의 비밀번호

    @Column(nullable = false, length = 30)
    private String name; // 화면에 표시될 user의 닉네임

    @Column(nullable = false, unique = true, length = 255)
    private String email; // 중복 가입 방지용 이메일

    // 추가: 유저가 삭제될 때 자식인 댓글들도 자동으로 함께 삭제되도록 설정
    @OneToMany(mappedBy = "user", cascade = CascadeType.REMOVE, orphanRemoval = true)
    private List<Comment> comments = new ArrayList<>();

    @Builder
    public User(String userId, String password, String name, String email) {
        this.userId = userId;
        this.password = password;
        this.name = name;
        this.email = email;
    }
    public void updateProfile(String name) {
        this.name = name;
    }
    public void updateEmail(String email) {
        this.email = email;
    }

    public void updatePassword(String encodedPassword) {
        this.password = encodedPassword;
    }
}