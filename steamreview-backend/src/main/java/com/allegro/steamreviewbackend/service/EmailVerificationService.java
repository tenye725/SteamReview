package com.allegro.steamreviewbackend.service;

import com.allegro.steamreviewbackend.exception.AuthException;
import com.allegro.steamreviewbackend.exception.ErrorCode;
import com.allegro.steamreviewbackend.repository.UserRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class EmailVerificationService {
    private final RedisTemplate<String, String> strRedisTemplate;
    private final UserRepository userRepository;
    private final JavaMailSender mailSender;

    // Redis Key Prefix 설계
    private static final String AUTH_CODE_PREFIX = "auth:email:";
    private static final String VERIFIED_PROV_PREFIX = "verified:email:";
    private static final String COOLDOWN_PREFIX = "email:cooldown:";

    // 동일 이메일 재발송 쿨다운(초)
    private static final long SEND_COOLDOWN_SECONDS = 60;

    @Value("${mail.from}")
    private String fromAddress;

    // 인증번호 생성 및 메일 발송
    public void sendVerificationCode(String email, String userName) {

        if (userRepository.findByEmail(email).isPresent()) {
            throw new AuthException(ErrorCode.DUPLICATED_EMAIL);
        }

        // 레이트 리밋: 같은 이메일로 60초 내 재발송 차단 (이메일 폭탄 방지)
        String cooldownKey = COOLDOWN_PREFIX + email;
        if (strRedisTemplate.hasKey(cooldownKey)) {
            throw new AuthException(ErrorCode.EMAIL_SEND_COOLDOWN);
        }

        // 6자리 난수 OTP 생성
        String code = String.format("%06d", new SecureRandom().nextInt(1000000));

        // Redis에 10분간 저장
        strRedisTemplate.opsForValue().set(
                AUTH_CODE_PREFIX + email,
                code,
                10,
                TimeUnit.MINUTES
        );

        // 쿨다운 표식 등록
        strRedisTemplate.opsForValue().set(
                cooldownKey,
                "1",
                SEND_COOLDOWN_SECONDS,
                TimeUnit.SECONDS
        );

        // 메일 본문(HTML)은 백엔드에서 직접 생성한다.
        // (프론트가 임의 HTML을 주입해 피싱 메일을 보내는 경로를 차단)
        String finalHtmlBody = buildVerificationEmailHtml(userName, code);

        // HTML 전송 메서드 호출
        sendHtmlEmail(email, "회원가입 이메일 인증번호", finalHtmlBody);
    }

    // 사용자가 입력한 인증번호 검증
    public void verifyCode(String email, String userInputCode) {
        String savedCode = strRedisTemplate.opsForValue().get(AUTH_CODE_PREFIX + email);

        // 인증번호가 만료되었거나 없을 때
        if (savedCode == null) {
            throw new AuthException(ErrorCode.INVALID_CODE);
        }

        // 인증번호 불일치
        if (!savedCode.equals(userInputCode)) {
            throw new AuthException(ErrorCode.INVALID_CODE);
        }

        // 인증 성공 시: 기존 인증번호 삭제 후, "인증 완료 증명 표식"을 10분간 저장
        strRedisTemplate.delete(AUTH_CODE_PREFIX + email);
        strRedisTemplate.opsForValue().set(
                VERIFIED_PROV_PREFIX + email,
                "true",
                10,
                TimeUnit.MINUTES
        );
    }

    // 최종 회원가입 시 검증용
    public void confirmVerificationStatus(String email) {
        String isVerified = strRedisTemplate.opsForValue().get(VERIFIED_PROV_PREFIX + email);

        if (isVerified == null || !isVerified.equals("true")) {
            throw new AuthException(ErrorCode.EMAIL_NOT_AUTHORIZED); // 인증받지 않은 이메일로 우회 가입 시도 차단
        }

        // 회원가입이 최종 성공할 것이므로 증명 표식 삭제
        strRedisTemplate.delete(VERIFIED_PROV_PREFIX + email);
    }

    // 인증 메일 HTML 본문 생성 (기존 프론트 SendMail.tsx 디자인을 백엔드로 이전)
    private String buildVerificationEmailHtml(String userName, String code) {
        String safeName = (userName == null || userName.isBlank()) ? "고객" : escapeHtml(userName);

        return """
                <div style="background-color:#f9fafb; padding:50px 20px; font-family:'Helvetica Neue', Helvetica, Arial, sans-serif; margin:0; width:100%; text-align:center;">
                  <div style="max-width:480px; margin:0 auto; background-color:#ffffff; border-radius:16px; padding:40px; border:1px solid #e5e7eb; box-shadow:0 4px 12px rgba(0,0,0,0.03); text-align:left;">
                    <h2 style="font-size:22px; font-weight:bold; color:#1f2937; margin-top:0; margin-bottom:24px; text-align:center; letter-spacing:-0.5px;">
                      📩 이메일 인증 안내
                    </h2>
                    <p style="font-size:15px; color:#4b5563; letter-spacing:-0.1px; line-height:1.6; margin-bottom:32px; margin-top:0;">
                      안녕하세요, <strong style="color:#111827; font-weight:700;">____NAME____</strong>님!<br />
                      회원가입을 완료하기 위해 아래의 인증번호를 가입 창에 입력해 주세요.
                    </p>
                    <div style="background-color:#eff6ff; border:1px solid #bfdbfe; border-radius:12px; padding:24px 20px; text-align:center; margin-bottom:32px;">
                      <span style="font-size:12px; font-weight:600; color:#3b82f6; display:block; margin-bottom:8px; letter-spacing:1px;">
                        인증번호 6자리
                      </span>
                      <strong style="font-size:32px; font-weight:800; color:#2563eb; letter-spacing:6px; display:block; font-family:monospace;">
                        ____CODE____
                      </strong>
                    </div>
                    <div style="border-top:1px solid #f3f4f6; padding-top:20px;">
                      <ul style="font-size:12px; color:#9ca3af; line-height:1.5; padding-left:20px; margin:0;">
                        <li style="margin-bottom:4px;">본 인증번호는 <strong style="color:#6b7280;">10분간만 유효</strong>합니다.</li>
                        <li>본인이 요청하지 않은 경우, 이 메일을 안전하게 무시하셔도 됩니다.</li>
                      </ul>
                    </div>
                  </div>
                  <p style="font-size:12px; color:#9ca3af; margin-top:24px; text-align:center;">
                    © nookie-server. All rights reserved.
                  </p>
                </div>
                """
                .replace("____NAME____", safeName)
                .replace("____CODE____", code);
    }

    // 사용자 이름이 메일 본문 HTML 구조를 깨거나 주입에 악용되지 않도록 이스케이프
    private String escapeHtml(String raw) {
        return raw.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }

    private void sendHtmlEmail(String to, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            // true 설정으로 멀티파트(HTML) 메시지 지원 및 UTF-8 인코딩 지정
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromAddress);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true); // ✨ 두 번째 인자에 true를 넣어야 HTML로 전송됩니다!

            mailSender.send(message);
        } catch (MessagingException e) {
            // 이메일 발송 실패 시 적절한 커스텀 예외를 던지거나 런타임 예외 처리
            throw new RuntimeException("이메일 발송에 실패했습니다.", e);
        }
    }
}
