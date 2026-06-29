import React from "react";

interface SendMailProps {
    userName?: string;
    authCode: string;
}

export default function SendMail({ userName = "고객", authCode }: SendMailProps) {
    return (
        // 전체 배경 (연한 회색)
        <div style={{
            backgroundColor: "#f9fafb",
            padding: "50px 20px",
            fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
            margin: "0",
            width: "100%",
            textAlign: "center"
        }}>
            {/* 메인 네모 카드 틀 */}
            <div style={{
                maxWidth: "480px",
                margin: "0 auto",
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "40px",
                border: "1px solid #e5e7eb",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.03)",
                textAlign: "left"
            }}>

                {/* 상단 타이틀 */}
                <h2 style={{
                    fontSize: "22px",
                    fontWeight: "bold",
                    color: "#1f2937",
                    marginTop: "0",
                    marginBottom: "24px",
                    textAlign: "center",
                    letterSpacing: "-0.5px"
                }}>
                    📩 이메일 인증 안내
                </h2>

                {/* 본문 설명 */}
                <p style={{
                    fontSize: "15px",
                    color: "#4b5563",
                    letterSpacing: "-0.1px", // 💡 lineSpacing을 올바른 CSS 속성인 letterSpacing으로 수정했습니다.
                    lineHeight: "1.6",
                    marginBottom: "32px",
                    marginTop: "0"
                }}>
                    안녕하세요, <strong style={{ color: "#111827", fontWeight: "700" }}>{userName}</strong>님!<br />
                    회원가입을 완료하기 위해 아래의 인증번호를 가입 창에 입력해 주세요.
                </p>

                {/* 강조된 인증번호 박스 틀 */}
                <div style={{
                    backgroundColor: "#eff6ff",
                    border: "1px solid #bfdbfe",
                    borderRadius: "12px",
                    padding: "24px 20px",
                    textAlign: "center",
                    marginBottom: "32px"
                }}>
                    <span style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#3b82f6",
                        display: "block",
                        marginBottom: "8px",
                        letterSpacing: "1px"
                    }}>
                        인증번호 6자리
                    </span>
                    <strong style={{
                        fontSize: "32px",
                        fontWeight: "800",
                        color: "#2563eb",
                        letterSpacing: "6px",
                        display: "block",
                        fontFamily: "monospace"
                    }}>
                        {authCode}
                    </strong>
                </div>

                {/* 하단 안내사항 (구분선 포함) */}
                <div style={{
                    borderTop: "1px solid #f3f4f6",
                    paddingTop: "20px" // 💡 오류 위험이 있던 중복 속성 'pt: "20px"'를 제거했습니다.
                }}>
                    <ul style={{
                        fontSize: "12px",
                        color: "#9ca3af",
                        lineHeight: "1.5",
                        paddingLeft: "20px",
                        margin: "0"
                    }}>
                        <li style={{ marginBottom: "4px" }}>
                            본 인증번호는 <strong style={{ color: "#6b7280" }}>10분간만 유효</strong>합니다.
                        </li>
                        <li>본인이 요청하지 않은 경우, 이 메일을 안전하게 무시하셔도 됩니다.</li>
                    </ul>
                </div>
            </div>

            {/* 하단 푸터 */}
            <p style={{
                fontSize: "12px",
                color: "#9ca3af",
                marginTop: "24px",
                textAlign: "center"
            }}>
                © nookie-server. All rights reserved.
            </p>
        </div>
    );
}