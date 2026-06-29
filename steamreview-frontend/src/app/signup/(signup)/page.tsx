"use client";
import { useState, useEffect } from "react";
import { signup, checkUserIdDuplication, sendVerificationCode, verifyEmailCode } from "@/src/services/userService";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
    const router = useRouter();

    const [userId, setUserId] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setconfirmPassword] = useState("");
    const [name, setName] = useState("");
    const [emailId, setEmailId] = useState("");
    const [emailDomain, setEmailDomain] = useState("");

    const [userMsg, setUserMsg] = useState("");
    const [passMsg, setPassMsg] = useState("");
    const [confirmPassMsg, setConfirmPassMsg] = useState("");
    const [nameMsg, setNameMsg] = useState("");
    const [error, setError] = useState("");

    const [isUserIdValid, setIsUserIdValid] = useState(false);
    const [isPasswordValid, setIsPasswordValid] = useState(false);

    // 이메일 OTP 인증 관련 상태
    const [verificationCode, setVerificationCode] = useState("");
    const [isEmailSent, setIsEmailSent] = useState(false);
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [emailMsg, setEmailMsg] = useState("");
    const [cooldown, setCooldown] = useState(0); // 인증번호 재발송 쿨다운(초)

    // 쿨다운 1초씩 감소 타이머
    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

    // 1. 원본 아이디 유효성 검사 100% 유지
    useEffect(() => {
        if (userId && !/^[a-zA-Z][a-zA-Z0-9]{2,29}$/.test(userId)) {
            setUserMsg("영문자로 시작하는 영문/숫자 조합 3~30자로 입력해주세요.");
            setIsUserIdValid(false);
        } else if (userId) {
            setUserMsg("형식이 올바릅니다. 중복 확인을 해주세요.");
        } else {
            setUserMsg("");
        }
    }, [userId]);

    // 2. 원본 비밀번호 안전도 측정 및 유효성 검사 100% 유지
    useEffect(() => {
        const passwordRegex = /^[a-zA-Z0-9!@#$]{8,50}$/;
        if (password.length > 0 && (password.length < 8 || password.length > 50)) {
            setPassMsg("비밀번호는 8자 이상 50자 이하로 입력해주세요");
        } else if (password.length > 0 && !passwordRegex.test(password)) {
            setPassMsg("영문, 숫자, 특수문자(!@#$)만 사용 가능합니다");
        } else if (password.length >= 12) {
            setPassMsg("안전한 길이의 비밀번호입니다");
        } else if (password.length >= 8) {
            setPassMsg("보통 수준의 비밀번호입니다");
        } else {
            setPassMsg("");
        }
    }, [password]);

    // 비밀번호 일치확인
    useEffect(() => {
        if (password && confirmPassword) {
            if (password === confirmPassword) {
                setConfirmPassMsg("비밀번호가 정확히 일치합니다.");
                setIsPasswordValid(true);
            } else {
                setConfirmPassMsg("비밀번호가 일치하지 않습니다. 다시 확인해주세요.");
                setIsPasswordValid(false);
            }
        } else {
            setConfirmPassMsg("");
            setIsPasswordValid(false);
        }
    }, [password, confirmPassword]);

    // 3. 원본 이름 유효성 검사 100% 유지
    useEffect(() => {
        if (name && !/^[a-zA-Z0-9가-힣]{2,30}$/.test(name)) {
            setNameMsg("특수문자 없이 2자 이상 30자 이하로 입력해주세요");
        } else if (name) {
            setNameMsg("사용 가능한 이름입니다");
        } else {
            setNameMsg("");
        }
    }, [name]);

    // 4. 원본 이메일 주소 변경 시 상태 초기화 트리거 100% 유지
    useEffect(() => {
        setIsEmailSent(false);
        setIsEmailVerified(false);
        setVerificationCode("");
        setEmailMsg("");
        setCooldown(0); // 다른 주소로 바꾸면 즉시 발송 가능하도록 쿨다운 해제
    }, [emailId, emailDomain]);

    // 5. 원본 아이디 중복 확인 로직 유지
    const handleCheckUserId = async () => {
        const userIdRegex = /^[a-zA-Z][a-zA-Z0-9]{2,29}$/;
        if (!userIdRegex.test(userId)) {
            setUserMsg("영문자로 시작하는 영문/숫자 조합 3~30자로 입력해주세요");
            setIsUserIdValid(false);
            return;
        }
        try {
            const isDuplicate = await checkUserIdDuplication(userId);
            if (isDuplicate) {
                setUserMsg("이미 사용 중인 아이디입니다");
                setIsUserIdValid(false);
            } else {
                setUserMsg("사용 가능한 아이디입니다");
                setIsUserIdValid(true);
            }
        } catch (err) {
            setUserMsg("중복 확인 시스템에 오류가 발생했습니다.");
            setIsUserIdValid(false);
        }
    };

    // 6. 이메일 인증번호 발송 핸들러 (메일 본문은 백엔드가 생성, 이름만 전달)
    const handleSendVerificationCode = async () => {
        if (cooldown > 0) return; // 쿨다운 중이면 무시

        const finalEmail = `${emailId.replace(/@/g, "")}@${emailDomain.replace(/@/g, "")}`;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(finalEmail)) {
            setEmailMsg("올바른 이메일 형식이 아닙니다.");
            return;
        }

        try {
            setEmailMsg("인증번호를 발송 중입니다...");

            await sendVerificationCode(finalEmail, name);

            setIsEmailSent(true);
            setCooldown(60); // 60초 재발송 제한 시작
            setEmailMsg("인증번호가 발송되었습니다. 메일함을 확인해주세요.");
        } catch (err) {
            setIsEmailSent(false);
            setEmailMsg(err instanceof Error ? err.message : "인증번호 발송에 실패했습니다.");
        }
    };

    // 7. 원본 인증번호 실시간 검증 핸들러 유지
    const handleConfirmVerificationCode = async () => {
        const finalEmail = `${emailId.replace(/@/g, "")}@${emailDomain.replace(/@/g, "")}`;

        try {
            const isSuccess = await verifyEmailCode(finalEmail, verificationCode);

            if (isSuccess) {
                setIsEmailVerified(true);
                setEmailMsg("이메일 인증이 완료되었습니다! 🎉");
            } else {
                setIsEmailVerified(false);
                setEmailMsg("인증번호가 일치하지 않습니다. 다시 확인해주세요.");
            }
        } catch (err) {
            setIsEmailVerified(false);
            setEmailMsg(err instanceof Error ? err.message : "인증번호 검증 중 오류가 발생했습니다.");
        }
    };

    // 8. 원본 회원가입 최종 제출 서브밋 핸들러 유지
    const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!isUserIdValid) {
            setError("아이디 중복 확인을 먼저 완료해주세요.");
            return;
        }

         if (!isPasswordValid) {
             setError("비밀번호 재입력을 먼저 완료해주세요");
             return;
         }

        if (!isEmailVerified) {
            setError("이메일 인증을 완료해주세요.");
            return;
        }

        const finalEmail = `${emailId.replace(/@/g, "")}@${emailDomain.replace(/@/g, "")}`;

        try {
            await signup(userId, password, name, finalEmail);
            router.push("/signup/success");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "회원가입 처리 중 오류가 발생했습니다.");
        }
    };

    return (
        <div className="w-full bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <h1 className="text-2xl font-bold mb-8 text-center">회원가입</h1>
            {error && <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm font-medium rounded-lg text-center">{error}</div>}

            <form onSubmit={handleSignup} className="space-y-6">
                {/* 아이디 영역 */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">아이디</label>
                    <div className="flex gap-2">
                        <input type="text" value={userId} placeholder="아이디를 입력하세요" className="flex-1 p-4 rounded-full border border-gray-200 outline-none focus:border-blue-400 transition-colors" onChange={(e) => { setUserId(e.target.value); setIsUserIdValid(false); }} required />
                        <button type="button" onClick={handleCheckUserId} className="px-5 py-2 bg-gray-100 hover:bg-gray-200 rounded-full text-sm font-bold whitespace-nowrap transition-colors cursor-pointer">중복 확인</button>
                    </div>
                    <p className={`text-xs mt-1 ${isUserIdValid ? "text-green-500" : userMsg === "형식이 올바릅니다. 중복 확인을 해주세요." ? "text-blue-500" : "text-red-500"}`}>{userMsg}</p>
                </div>

                {/* 비밀번호 영역 */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호</label>
                    <input type="password" value={password} placeholder="비밀번호를 재입력" className="w-full p-4 rounded-full border border-gray-200 outline-none focus:border-blue-400 transition-colors" onChange={(e) => setPassword(e.target.value)} required />
                    <p className={`text-xs mt-1 ${password.length >= 12 ? "text-green-500" : password.length >= 8 ? "text-orange-500" : "text-red-500"}`}>{passMsg}</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호 재입력</label>
                    <input type="password" value={confirmPassword} placeholder="비밀번호를 입력하세요" className="w-full p-4 rounded-full border border-gray-200 outline-none focus:border-blue-400 transition-colors" onChange={(e) => setconfirmPassword(e.target.value)} required />
                    <p className={`text-xs mt-1 ${isPasswordValid ? "text-green-500" : "text-red-500"}`}>{confirmPassMsg}</p>
                </div>



                {/* 이름 영역 */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">이름</label>
                    <input type="text" value={name} placeholder="이름을 입력하세요" className="w-full p-4 rounded-full border border-gray-200 outline-none focus:border-blue-400 transition-colors" onChange={(e) => setName(e.target.value)} required />
                    <p className={`text-xs mt-1 ${nameMsg.includes("사용") ? "text-green-500" : "text-red-500"}`}>{nameMsg}</p>
                </div>

                {/* 이메일 및 인증번호 입력 영역 */}
                <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700">이메일</label>

                    {/* 이메일 주소 입력란 */}
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            value={emailId}
                            placeholder="이메일"
                            className="flex-[2] p-4 rounded-full border border-gray-200 outline-none focus:border-blue-400 disabled:bg-gray-50 disabled:text-gray-400"
                            onChange={(e) => setEmailId(e.target.value.replace(/@/g, ""))}
                            disabled={isEmailVerified}
                            required
                        />
                        <span className="text-gray-500 font-bold shrink-0">@</span>

                        <div className="flex-[3] flex gap-2">
                            <input
                                type="text"
                                value={emailDomain}
                                placeholder="도메인 입력"
                                className="w-full p-4 rounded-full border border-gray-200 outline-none focus:border-blue-400 disabled:bg-gray-50 disabled:text-gray-400"
                                onChange={(e) => setEmailDomain(e.target.value.replace(/@/g, ""))}
                                disabled={isEmailVerified}
                                required
                            />
                            <select
                                onChange={(e) => {
                                    if (e.target.value !== "custom") {
                                        setEmailDomain(e.target.value);
                                    }
                                }}
                                className="p-4 rounded-full border border-gray-200 outline-none focus:border-blue-400 bg-white disabled:bg-gray-50 disabled:text-gray-400"
                                disabled={isEmailVerified}
                            >
                                <option value="custom">직접 입력</option>
                                <option value="gmail.com">gmail.com</option>
                                <option value="naver.com">naver.com</option>
                                <option value="kakao.com">kakao.com</option>
                            </select>
                        </div>
                    </div>

                    {/* 인증번호 요청 버튼 */}
                    {!isEmailVerified && (
                        <button
                            type="button"
                            onClick={handleSendVerificationCode}
                            disabled={!emailId || !emailDomain || cooldown > 0}
                            className="w-full py-3.5 bg-gray-800 hover:bg-gray-900 text-white disabled:bg-gray-100 disabled:text-gray-400 font-bold rounded-full text-sm transition-colors cursor-pointer"
                        >
                            {cooldown > 0
                                ? `재발송까지 ${cooldown}초`
                                : isEmailSent ? "인증번호 재발송" : "인증번호 발송"}
                        </button>
                    )}

                    {/* 인증번호 입력란 (anime-fade-in 원본 트랜지션 클래스 유지) */}
                    {isEmailSent && !isEmailVerified && (
                        <div className="flex gap-2 anime-fade-in">
                            <input
                                type="text"
                                value={verificationCode}
                                placeholder="인증번호 6자리 입력"
                                maxLength={6}
                                className="flex-1 p-4 rounded-full border border-gray-200 outline-none focus:border-blue-400 text-center tracking-widest font-bold"
                                onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ""))}
                                required
                            />
                            <button
                                type="button"
                                onClick={handleConfirmVerificationCode}
                                disabled={verificationCode.length !== 6}
                                className="px-6 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 disabled:bg-gray-50 disabled:text-gray-400 font-bold rounded-full text-sm transition-colors border border-blue-100 cursor-pointer"
                            >
                                인증 확인
                            </button>
                        </div>
                    )}

                    {/* 이메일 상태 메시지 */}
                    {emailMsg && (
                        <p className={`text-xs mt-1 font-medium ${isEmailVerified ? "text-green-500" : "text-blue-500"}`}>
                            {emailMsg}
                        </p>
                    )}
                </div>

                {/* 최종 회원가입 버튼 */}
                <button
                    type="submit"
                    disabled={!isUserIdValid || !isEmailVerified}
                    className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-4 rounded-full transition-colors shadow-sm disabled:cursor-not-allowed cursor-pointer"
                >
                    회원가입 완료
                </button>
            </form>

            <div className="mt-8 text-center text-sm text-gray-600">
                이미 계정이 있으신가요?&nbsp;
                <Link href="/login" className="text-blue-500 font-bold hover:underline">로그인 하기</Link>
            </div>
        </div>
    );
}