package com.allegro.steamreviewbackend.controller;

import com.allegro.steamreviewbackend.dto.comment.CommentRes;
import com.allegro.steamreviewbackend.dto.user.*;

import com.allegro.steamreviewbackend.service.EmailVerificationService;
import com.allegro.steamreviewbackend.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.allegro.steamreviewbackend.service.CommentService;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@RequiredArgsConstructor
@RequestMapping("/api/users")
@RestController

public class UserController {
    private final UserService userService;
    private final CommentService commentService;
    private final EmailVerificationService emailVerificationService;

    // 회원가입
    @PostMapping("/signup")
    public ResponseEntity<Void> signup(@Valid @RequestBody UserSignupReq userSignup) {
        userService.signUp(userSignup);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    // 로그인
    @PostMapping("/login")
    public ResponseEntity<String> login(@Valid @RequestBody UserLoginReq login) {
        String token = userService.login(login);
        return ResponseEntity.ok(token);
    }

    // 로그아웃
    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            @AuthenticationPrincipal String userId,
            HttpServletRequest request) {

        // 헤더에서 토큰 직접 추출
        String authHeader = request.getHeader("Authorization");

        // 토큰이 유효한지 검사
        if(authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7); // "Bearer " 제거
            userService.logout(token);  // 토큰을 넘김
        }

        return ResponseEntity.ok().build();
    }

    // 이름 정보 수정
    @PutMapping("/me/name")
    public ResponseEntity<?> updateName(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody UserNameUpdateReq update) {

        // 필터가 파싱해준 userId를 그대로 사용한다.
        String resultMessage = userService.updateName(userId, update);
        return ResponseEntity.ok(resultMessage);
    }

    // 이메일 정보 수정
    @PutMapping("/me/email")
    public ResponseEntity<String> updateEmail(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody UserEmailUpdateReq request) {

        String resultMessage = userService.updateEmail(userId, request);

        return ResponseEntity.ok(resultMessage);
    }

    // 비밀번호 수정
    @PutMapping("/me/password")
    public ResponseEntity<?> updatePassword(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody UserPasswordUpdateReq req) {

        userService.updatePassword(userId, req);
        return ResponseEntity.ok(Collections.singletonMap("success", true));
    }

    // 회원 탈퇴
    @DeleteMapping("/me")
    public ResponseEntity<?> delete(
            @AuthenticationPrincipal String userId,
            HttpServletRequest request) {

        // 탈퇴 시 현재 토큰을 블랙리스트에 등록하기 위해 헤더에서 추출한다.
        String authHeader = request.getHeader("Authorization");
        String token = (authHeader != null && authHeader.startsWith("Bearer "))
                ? authHeader.substring(7)
                : null;

        userService.deleteUser(userId, token);
        return ResponseEntity.ok().build();
    }

    // 유저 댓글 불러오기
    @GetMapping("/me/reviews")
    public ResponseEntity<List<CommentRes>> getReviews(@AuthenticationPrincipal String userId) {
        // 본인이 작성한 모든 리뷰를 DB에서 조회하여 반환
        return ResponseEntity.ok(commentService.getMyComments(userId));
    }

    // 유저 정보 불러오기
    @GetMapping("/me")
    public ResponseEntity<UserInfoRes> getMyInfo(@AuthenticationPrincipal String userId) {
        // 서비스 계층에서 유저 정보를 가져와 DTO로 변환
        UserInfoRes userInfo = userService.getUserInfo(userId);
        return ResponseEntity.ok(userInfo);
    }

    // 사전 아이디 중복 체크
    @GetMapping("/check-id")
    public ResponseEntity<Boolean> checkId(@RequestParam String userId) {
        // 중복이면 true, 중복이 아니면 false를 반환하도록 설계
        boolean isDuplicate = userService.isUserIdDuplicate(userId);
        return ResponseEntity.ok(isDuplicate);
    }

    // 이메일 OTP 인증 요청
    @PostMapping("/send-code")
    public ResponseEntity<Void> sendVerificationCode(@Valid @RequestBody EmailRequestDto request) {
        emailVerificationService.sendVerificationCode(request.getEmail(), request.getName());
        return ResponseEntity.ok().build();
    }

    // 이메일 인증번호(OTP) 검증
    @PostMapping("/verify-code")
    public ResponseEntity<Map<String, Boolean>> verifyCode(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String code = body.get("code");

        emailVerificationService.verifyCode(email, code);
        return ResponseEntity.ok(Collections.singletonMap("success", true));
    }
}