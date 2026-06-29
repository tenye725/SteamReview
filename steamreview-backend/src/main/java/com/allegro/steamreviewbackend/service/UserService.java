package com.allegro.steamreviewbackend.service;

import com.allegro.steamreviewbackend.dto.user.*;
import com.allegro.steamreviewbackend.entity.User;
import com.allegro.steamreviewbackend.exception.AuthException;
import com.allegro.steamreviewbackend.exception.ErrorCode;
import com.allegro.steamreviewbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.allegro.steamreviewbackend.security.JwtToken;

import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder userpass;
    private final RedisTemplate<String, String> strRedisTemplate;
    private final JwtToken jwtTokenProvider; // 토큰 클래스 패스
    private final EmailVerificationService emailVerificationService;

    @Transactional
    public void signUp(UserSignupReq request){
        // 아이디 / 이메일 중복 체크
        if(userRepository.existsByUserId(request.getUserId()))
            throw new AuthException(ErrorCode.DUPLICATED_ID);
        if(userRepository.existsByEmail(request.getEmail()))
            throw new AuthException(ErrorCode.DUPLICATED_EMAIL);

        // 이메일 인증 여부 최종 체크
        emailVerificationService.confirmVerificationStatus(request.getEmail());

        // 패스워드 해싱 후 저장
        User user = User.builder()
                .userId(request.getUserId())
                .password(userpass.encode(request.getPassword()))
                .name(request.getName())
                .email(request.getEmail())
                .build();
        userRepository.save(user);
    }

    // 로그인
    public String login(UserLoginReq request) {
        //존재하는 user_id인지 확인하는 작업
        User user = userRepository.findByUserId(request.getUserId())
                .orElseThrow(() -> new AuthException(ErrorCode.INVALID_ID));

        //비밀번호가 일치하는지 확인
        if (!userpass.matches(request.getPassword(), user.getPassword())) {
            throw new AuthException(ErrorCode.INVALID_PASSWORD);
        }

        // jwt 토큰을 생성해서 반환
        return jwtTokenProvider.createToken(user.getUserId());
    }

    // 로그아웃
    public void logout(String token) {
        String redisKey= "jwt:blacklist:" + token;
        strRedisTemplate.opsForValue().set(redisKey, "1", 24, TimeUnit.HOURS);
    }

    // 유저 이름 수정
    @Transactional
    public String updateName(String userId, UserNameUpdateReq request) {

        // 1. 기존 유저 정보 조회
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new AuthException(ErrorCode.USER_NOT_FOUND));

        String oldName = user.getName(); // 수정 전 이름 기억
        String newName = request.getName(); // 수정할 이름 기억
        user.updateProfile(newName);

        return String.format(
                "성공적으로 회원 정보가 수정되었습니다!\n" + "[이름 변경]: %s ➔ %s\n", oldName, newName
        );
    }

    // 비밀번호 수정
    @Transactional
    public void updatePassword(String userId, UserPasswordUpdateReq request) {
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new AuthException(ErrorCode.USER_NOT_FOUND));

        // 1. 현재 비밀번호 검증
        if(!userpass.matches(request.currentPassword(), user.getPassword())) {
            throw new AuthException(ErrorCode.INVALID_PASSWORD);
        }

        user.updatePassword(userpass.encode(request.newPassword()));
    }

    @Transactional
    public String updateEmail(String userId, UserEmailUpdateReq request) {
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new AuthException(ErrorCode.USER_NOT_FOUND));

        String oldEmail = user.getEmail();
        String newEmail = request.getEmail();

        if (!oldEmail.equals(newEmail) && userRepository.existsByEmail(newEmail)) {
            throw new AuthException(ErrorCode.DUPLICATED_EMAIL);
        }

        // 회원가입과 동일하게, 새 이메일에 대한 인증 완료 여부를 최종 확인한다.
        // (프론트가 send-code/verify-code를 거쳐 남긴 인증 표식을 검증 후 소비)
        emailVerificationService.confirmVerificationStatus(newEmail);

        user.updateEmail(newEmail);

        return String.format(
                "성공적으로 회원 정보가 수정되었습니다!\n" + "[이메일 변경]: %s ➔ %s\n", oldEmail, newEmail
        );
    }

    // 회원 탈퇴
    @Transactional
    public void deleteUser(String userId, String token) {
        // DB에서 삭제
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new AuthException(ErrorCode.USER_NOT_FOUND));
        userRepository.delete(user);

        // 탈퇴 후에도 기존 토큰이 만료(24h) 전까지 유효하지 않도록 블랙리스트에 등록한다.
        if (token != null) {
            strRedisTemplate.opsForValue().set("jwt:blacklist:" + token, "1", 24, TimeUnit.HOURS);
        }
    }

    // 내 정보 조회
    @Transactional
    public UserInfoRes getUserInfo(String userId) {
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new AuthException(ErrorCode.USER_NOT_FOUND));

        return UserInfoRes.fromEntity(user);
    }

    // 사전 아이디 중복 체크
    public boolean isUserIdDuplicate(String userId) {
        // 레포지토리(Repository)의 existsByUserId 메서드 호출
        return userRepository.existsByUserId(userId);
    }
}
