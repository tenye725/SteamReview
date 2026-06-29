"use client";

import React, {useEffect, useState} from "react";
import { login } from "@/src/services/userService";
import Link from "next/link";
import {useRouter} from "next/navigation";

export default function LoginPage() {
    const [userId, setUserId] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    // 토스트 상태 관리
    const [toast, setToast] = useState<{ show: boolean; message: string; isError?: boolean }>({ show: false, message: '', isError: false });

    // 토스트 출력 함수
    const showToast = (message: string, isError: boolean = false) => {
        setToast({ show: true, message, isError });
        setTimeout(() => setToast({ show: false, message: '', isError: false }), 3000);
    };

    // 리다이렉트 시 전달된 메시지 확인 (useEffect)
    useEffect(() => {
        const pendingMsg = localStorage.getItem("pendingToast");
        if (pendingMsg) {
            // 비동기 처리 해주면 에러 확실히 해결
            setTimeout(() => {
                showToast(pendingMsg, true);
                localStorage.removeItem("pendingToast");
            }, 0);
        }
    }, []);

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        try {
            const token = await login(userId, password);
            localStorage.setItem("token", token);
            localStorage.setItem("userId", userId);
            window.dispatchEvent(new Event("storage"));
            router.push("/");
        } catch (err: unknown) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("로그인 중 알 수 없는 오류가 발생하였습니다.");
            }
        }
    };

    return (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <h1 className="text-2xl font-bold mb-8 text-center">로그인</h1>

            {error && (
                <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm font-medium rounded-lg text-center">
                    {error}
                </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">아이디</label>
                    <input
                        type="text"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        placeholder="아이디를 입력하세요"
                        className="w-full p-4 rounded-full border border-gray-200 outline-none focus:border-blue-400 transition-colors"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="비밀번호를 입력하세요"
                        className="w-full p-4 rounded-full border border-gray-200 outline-none focus:border-blue-400 transition-colors"
                        required
                    />
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-full transition-colors shadow-sm cursor-pointer"
                >
                    로그인하기
                </button>
            </form>

            <div className="mt-8 text-center text-sm text-gray-600">
                계정이 없으신가요?&nbsp;
                <Link href="/signup" className="text-blue-500 font-bold hover:underline">
                    회원가입 하기
                </Link>
            </div>
            {toast.show && (
                <div className={`fixed bottom-8 right-8 z-50 text-white px-6 py-3 rounded-lg shadow-lg font-medium transition-colors duration-300
                    ${toast.isError ? 'bg-red-500' : 'bg-gray-800'}`}
                >
                    {toast.message}
                </div>
            )}
        </div>
    );
}