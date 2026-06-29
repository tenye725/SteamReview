'use client';

import { useEffect, useState, useRef } from 'react';
// 1. deleteUser 임포트 추가
import {getMyInfo, updateUserName, updatePassword, deleteUser, updateEmail, sendVerificationCode, verifyEmailCode} from "@/src/services/userService";
// 2. 페이지 이동을 위한 useRouter 임포트 추가
import { useRouter } from 'next/navigation';
import CheckModal from "@/src/components/CheckModal";

export default function MyInfoPage() {
    const router = useRouter();
    const [userInfo, setUserInfo] = useState({ userId: '', name: '', email: '' });

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // 이름 수정 상태
    const [isNameEditing, setIsNameEditing] = useState(false);
    const [tempName, setTempName] = useState('');
    const nameInputRef = useRef<HTMLInputElement>(null);

    // 이메일 수정 및 내부 분할 도메인 상태 관리
    const [isEmailEditing, setIsEmailEditing] = useState(false);
    const [emailId, setEmailId] = useState("");
    const [emailDomain, setEmailDomain] = useState("");
    const [verificationCode, setVerificationCode] = useState("");
    const [isEmailSent, setIsEmailSent] = useState(false);
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [emailMsg, setEmailMsg] = useState("");
    const [cooldown, setCooldown] = useState(0); // 인증번호 재발송 쿨다운(초)

    // 비밀번호 수정 상태
    const [isPasswordEditing, setIsPasswordEditing] = useState(false);
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
    const [passwordMatchMsg, setPasswordMatchMsg] = useState('');
    const [isPasswordValid, setIsPasswordValid] = useState(false);
    const [passwordServerExMsg, setPasswordServerExMsg] = useState('');

    // 토스트 색상 구분
    const [toast, setToast] = useState<{ show: boolean; message: string; isError?: boolean }>({ show: false, message: '', isError: false });

    // 두 번째 인자 true 받으면 빨간색
    const showToast = (message: string, isError: boolean = false) => {
        setToast({ show: true, message, isError });
        setTimeout(() => setToast({ show: false, message: '', isError: false }), 3000);
    };

    // 새 비밀번호와 새 비밀번호 확인 필드가 바뀔 때마다 일치 여부 감시
    useEffect(() => {
        if (passwords.new || passwords.confirm) {
            if (passwords.new.length > 0 && (passwords.new.length < 8 || passwords.new.length > 50)) {
                setPasswordMatchMsg("비밀번호는 8자 이상 50자 이하여야 합니다.");
                setIsPasswordValid(false);
            } else if (passwords.new === passwords.confirm) {
                setPasswordMatchMsg("비밀번호가 정확히 일치합니다.");
                setIsPasswordValid(true);
            } else {
                setPasswordMatchMsg("비밀번호가 일치하지 않습니다. 다시 확인해주세요.");
                setIsPasswordValid(false);
            }
        } else {
            setPasswordMatchMsg("");
            setIsPasswordValid(false);
        }
        setPasswordServerExMsg("");
    }, [passwords.new, passwords.confirm, passwords.current]);

    //이메일 작성란 수정 시 인증 상태 실시간 완전 초기화 훅
    useEffect(() => {
        setIsEmailSent(false);
        setIsEmailVerified(false);
        setVerificationCode("");
        setEmailMsg("");
        setCooldown(0); // 다른 주소로 바꾸면 즉시 발송 가능하도록 쿨다운 해제
    }, [emailId, emailDomain]);

    // 쿨다운 1초씩 감소 타이머
    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

    useEffect(() => {
        const loadUserInfo = async () => {
            const token = localStorage.getItem("token");
            if (!token) return;
            try {
                const data = await getMyInfo(token);
                setUserInfo(data);
                setTempName(data.name);

                if (data.email && data.email.includes('@')) {
                    const [id, domain] = data.email.split('@');
                    setEmailId(id);
                    setEmailDomain(domain);
                }
            } catch (error) {
                console.error("마이페이지 로드 실패:", error);
            }
        };
        loadUserInfo();
    }, []);

    const handleNameUpdate = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;
        if (tempName.trim().length < 2) {
            showToast("이름은 2자 이상 입력해주세요.", true);
            return;
        }
        if (tempName.length > 30) {
            showToast("이름은 30자 이하로 입력해주세요.", true);
            return;
        }
        try {
            await updateUserName(tempName, token);
            setUserInfo({ ...userInfo, name: tempName });
            setIsNameEditing(false);
            showToast("이름이 변경되었습니다.");
        } catch (error) {
            showToast("이름 변경에 실패했습니다.", true); //실패 시 뒤에 true 추가
        }
    };

    // 회원 마이페이지 정보 수정 인증번호 발송 (메일 본문은 백엔드가 생성, 이름만 전달)
    const handleSendVerificationCode = async () => {
        if (cooldown > 0) return; // 쿨다운 중이면 무시

        const finalEmail = `${emailId.replace(/@/g, "")}@${emailDomain.replace(/@/g, "")}`;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(finalEmail)) {
            setEmailMsg("올바른 이메일 형식이 아닙니다.");
            return;
        }

        try {
            setEmailMsg("인증번호를 발송 중입니다...");

            await sendVerificationCode(finalEmail, userInfo.name);

            setIsEmailSent(true);
            setCooldown(60); // 60초 재발송 제한 시작
            setEmailMsg("인증번호가 발송되었습니다. 메일함을 확인해주세요.");
            showToast("인증번호가 발송되었습니다.");
        } catch (err) {
            setIsEmailSent(false);
            setEmailMsg(err instanceof Error ? err.message : "인증번호 발송에 실패했습니다.");
            showToast("인증번호 발송에 실패했습니다.", true);
        }
    };

    const handleConfirmVerificationCode = async () => {
        const finalEmail = `${emailId.replace(/@/g, "")}@${emailDomain.replace(/@/g, "")}`;

        try {
            const isSuccess = await verifyEmailCode(finalEmail, verificationCode);

            if (isSuccess) {
                setIsEmailVerified(true);
                setEmailMsg("이메일 인증이 완료되었습니다!");
                showToast("이메일 인증 성공!");
            } else {
                setIsEmailVerified(false);
                setEmailMsg("인증번호가 일치하지 않습니다. 다시 확인해주세요.");
                showToast("인증번호가 불일치합니다.", true);
            }
        } catch (err) {
            setIsEmailVerified(false);
            setEmailMsg(err instanceof Error ? err.message : "인증번호 검증 중 오류가 발생했습니다.");
        }
    };

    // 이메일을 서버 데이터베이스에 업데이트 처리
    const handleEmailUpdate = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        if (!isEmailVerified) {
            showToast("이메일 인증을 완료해주세요.", true);
            return;
        }

        const finalEmail = `${emailId.replace(/@/g, "")}@${emailDomain.replace(/@/g, "")}`;
        try {
            await updateEmail(finalEmail, token);
            setUserInfo({ ...userInfo, email: finalEmail });
            setIsEmailEditing(false);
            showToast("이메일이 변경되었습니다.");
        } catch (error) {
            showToast("이메일 변경에 실패했습니다. 중복된 메일인지 확인하세요.", true);
        }
    };

    const handlePasswordUpdate = async () => {
        //조건 검사
        if (!isPasswordValid) {
            return;
        }
        const token = localStorage.getItem("token");
        if (!token) return;
        try {
            await updatePassword(passwords.current, passwords.new, token);
            showToast("비밀번호가 변경되었습니다.");
            setIsPasswordEditing(false);
            setPasswords({ current: '', new: '', confirm: '' });
            setPasswordServerExMsg("");
        } catch (error) {
            // 원본 변수와 로직을 완벽히 유지하면서 토스트 알림을 빨간색으로 트리거합니다.
            setPasswordServerExMsg(error instanceof Error ? error.message : "현재 비밀번호가 일치하지 않거나 변경에 실패했습니다.");
            showToast("비밀번호 변경에 실패했습니다.", true);
        }
    };

    // 3. 회원 탈퇴 핸들러 함수 구현
    const handleDeleteUser = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            showToast("인증 정보가 없습니다. 다시 로그인해 주세요.", true);
            return;
        }

        try {
            await deleteUser(token);
            localStorage.removeItem("token");
            localStorage.removeItem("userId");
            router.push("/goodbye");
        } catch (error) {
            showToast(error instanceof Error ? error.message : "회원 탈퇴 처리 중 오류가 발생했습니다.", true);
        }
    };

    return (
        <main className="flex justify-center p-10">
            <div className="w-full max-w-3xl bg-gray-100 p-8 rounded-lg">
                <h1 className="text-2xl font-bold mb-8">내 정보</h1>

                <div className="space-y-8">
                    {/* ID */}
                    <div className="flex items-end gap-4">
                        <div className="flex-1">
                            <label className="block text-sm font-medium mb-1">ID</label>
                            <div className="w-full bg-white p-3 rounded-full border border-gray-200 text-gray-500">
                                {userInfo.userId || '불러오는 중...'}
                            </div>
                        </div>
                        <div className="w-[156px]"></div>
                    </div>

                    {/* Password */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-end gap-4">
                            <div className="flex-1">
                                <label className="block text-sm font-medium mb-1">password</label>
                                <input type="password" value="******" readOnly className="w-full bg-white p-3 rounded-full border border-gray-200 outline-none" />
                            </div>
                            <button
                                onClick={() => {
                                    setIsPasswordEditing(!isPasswordEditing);
                                    setPasswords({ current: '', new: '', confirm: '' });
                                    setPasswordServerExMsg("");
                                }}
                                className= {`
                                ${isPasswordEditing ? "bg-gray-400" : "bg-emerald-500"}
                                ${isPasswordEditing ? "hover:bg-gray-500" : "hover:bg-emerald-600"}
                                w-[156px] text-white px-6 py-[11px] rounded-lg hover:bg-emerald-600 transition cursor-pointer
                                `}
                            >
                                {isPasswordEditing ? "취소" : "수정"}
                            </button>
                        </div>

                        {isPasswordEditing && (
                            <div className="bg-blue-50 p-6 rounded-xl border border-blue-200 space-y-3">
                                <input type="password" placeholder="현재 비밀번호" value={passwords.current} className="w-full p-3 rounded-full border border-blue-200 outline-none bg-white" onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} />
                                <input type="password" placeholder="새 비밀번호" value={passwords.new} className="w-full p-3 rounded-full border border-blue-200 outline-none bg-white" onChange={(e) => setPasswords({ ...passwords, new: e.target.value })} />
                                <input type="password" placeholder="새 비밀번호 확인" value={passwords.confirm} className="w-full p-3 rounded-full border border-blue-200 outline-none bg-white" onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} />

                                {passwordMatchMsg && (
                                    <p className={`text-xs pl-3 font-semibold ${isPasswordValid ? "text-green-500" : "text-red-500"}`}>
                                        {passwordMatchMsg}
                                    </p>
                                )}

                                {passwordServerExMsg && (
                                    <p className="text-xs pl-3 font-semibold text-red-500">
                                        {passwordServerExMsg}
                                    </p>
                                )}

                                <button
                                    onClick={handlePasswordUpdate}
                                    disabled={!isPasswordValid}
                                    className={`px-6 py-2 rounded-lg text-white font-bold transition ${isPasswordValid ? 'bg-blue-500 hover:bg-blue-600 cursor-pointer' : 'bg-gray-300 cursor-not-allowed'} cursor-pointer`}
                                >
                                    확인
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Name */}
                    <div className="flex items-end gap-4">
                        <div className="flex-1">
                            <label className="block text-sm font-medium mb-1">이름</label>
                            <input
                                ref={nameInputRef}
                                type="text"
                                value={isNameEditing ? tempName : userInfo.name}
                                onChange={(e) => setTempName(e.target.value)}
                                readOnly={!isNameEditing}
                                className={`w-full p-3 rounded-full border outline-none transition-colors  
                                    ${isNameEditing ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200'}`}
                            />
                        </div>
                        <div className="w-[156px] flex gap-2">
                            {!isNameEditing ? (
                                <button
                                    onClick={() => { setIsNameEditing(true); setTimeout(() => nameInputRef.current?.focus(), 100); }}
                                    className="w-full bg-emerald-500 text-white px-6 py-[11px] rounded-lg hover:bg-emerald-600 transition cursor-pointer"
                                >
                                    수정
                                </button>
                            ) : (
                                <>
                                    <button onClick={handleNameUpdate} className="flex-1 bg-blue-500 text-white py-[11px] rounded-lg hover:bg-blue-600 transition cursor-pointer">확인</button>
                                    <button onClick={() => { setIsNameEditing(false); setTempName(userInfo.name); }} className="flex-1 bg-gray-400 text-white py-[11px] rounded-lg hover:bg-gray-500 transition cursor-pointer">취소</button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-end gap-4">
                            <div className="flex-1">
                                <label className="block text-sm font-medium mb-1">이메일</label>
                                {!isEmailEditing ? (
                                    // 비활성 시 가독성 높은 이메일 원본 텍스트 노출
                                    <div className="w-full bg-white p-3 rounded-full border border-gray-200 text-gray-500">
                                        {userInfo.email || '불러오는 중...'}
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 bg-blue-50 p-4 rounded-2xl border border-blue-200">
                                        <input
                                            type="text"
                                            value={emailId}
                                            placeholder="이메일"
                                            className="flex-[2] p-2 rounded-lg border border-gray-200 outline-none bg-white text-sm"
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
                                                className="w-full p-2 rounded-lg border border-gray-200 outline-none bg-white text-sm"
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
                                                className="p-2 rounded-lg border border-gray-200 outline-none bg-white text-xs shrink-0"
                                                disabled={isEmailVerified}
                                            >
                                                <option value="custom">직접 입력</option>
                                                <option value="gmail.com">gmail.com</option>
                                                <option value="naver.com">naver.com</option>
                                                <option value="kakao.com">kakao.com</option>
                                            </select>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* 오른쪽 이메일 수정 모드 토글 대행 제어부 */}
                            <div className="w-[156px] flex gap-2">
                                {!isEmailEditing ? (
                                    <button
                                        onClick={() => {
                                            setIsEmailEditing(true);
                                            setIsEmailVerified(false);
                                            setIsEmailSent(false);
                                        }}
                                        className="w-full bg-emerald-500 text-white px-6 py-[11px] rounded-lg hover:bg-emerald-600 transition cursor-pointer"
                                    >
                                        수정
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => {
                                            setIsEmailEditing(false);
                                            // 복구
                                            if(userInfo.email.includes('@')){
                                                const [id, dom] = userInfo.email.split('@');
                                                setEmailId(id); setEmailDomain(dom);
                                            }
                                        }}
                                        className="w-full bg-gray-400 text-white py-[11px] rounded-lg hover:bg-gray-500 transition cursor-pointer"
                                    >
                                        취소
                                    </button>
                                )}
                            </div>
                        </div>

                        {isEmailEditing && (
                            <div className="bg-blue-50/50 p-4 rounded-xl border border-dashed border-blue-200 space-y-3 mt-1">
                                {!isEmailVerified && (
                                    <button
                                        type="button"
                                        onClick={handleSendVerificationCode}
                                        disabled={!emailId || !emailDomain || cooldown > 0}
                                        className="w-full py-2.5 bg-gray-800 hover:bg-gray-900 text-white disabled:bg-gray-200 disabled:text-gray-400 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                                    >
                                        {cooldown > 0
                                            ? `재발송까지 ${cooldown}초`
                                            : isEmailSent ? "인증번호 재발송" : "인증번호 발송"}
                                    </button>
                                )}

                                {/* OTP 6자리 인풋 */}
                                {isEmailSent && !isEmailVerified && (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={verificationCode}
                                            placeholder="인증번호 6자리"
                                            maxLength={6}
                                            className="flex-1 p-3 rounded-lg border border-gray-200 bg-white outline-none text-center tracking-widest font-bold text-sm"
                                            onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ""))}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleConfirmVerificationCode}
                                            disabled={verificationCode.length !== 6}
                                            className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 disabled:bg-gray-100 disabled:text-gray-400 font-bold rounded-lg text-xs transition-colors border border-blue-100 cursor-pointer"
                                        >
                                            인증 확인
                                        </button>
                                    </div>
                                )}

                                {emailMsg && (
                                    <p className={`text-xs pl-2 font-semibold ${isEmailVerified ? "text-green-500" : "text-blue-500"}`}>
                                        {emailMsg}
                                    </p>
                                )}

                                {/* 최종 변경 사항 데이터베이스 저장 승인 버튼 */}
                                <button
                                    onClick={handleEmailUpdate}
                                    disabled={!isEmailVerified}
                                    className={`w-full py-2.5 text-white font-bold rounded-xl text-xs transition ${isEmailVerified ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-300 cursor-not-allowed'} cursor-pointer`}
                                >
                                    이메일 변경
                                </button>
                            </div>
                        )}
                    </div>

                    {/* 4. 회원 탈퇴 버튼 */}
                    <div className="pt-4 border-t border-gray-200 flex justify-end">
                        <button
                            onClick={() => setIsDeleteModalOpen(true)}
                            className="text-sm text-red-500 font-medium hover:text-red-700 hover:underline transition-colors cursor-pointer"
                        >
                            회원 탈퇴
                        </button>
                    </div>
                </div>
            </div>

            {/*토스트*/}
            {toast.show && (
                <div className={`fixed bottom-8 right-8 z-50 text-white px-6 py-3 rounded-lg shadow-lg animate-toast-custom font-medium transition-colors duration-300
                    ${toast.isError ? 'bg-red-500' : 'bg-gray-800'}`}
                >
                    {toast.message}
                </div>
            )}

            <CheckModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteUser}
                message="정말 탈퇴하시겠습니까? 탈퇴 시 모든 정보와 데이터가 삭제되며 복구할 수 없습니다."
            />
        </main>
    );
}