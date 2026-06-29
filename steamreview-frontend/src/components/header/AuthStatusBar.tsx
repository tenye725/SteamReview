"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {logout} from "@/src/services/userService";
import {useRouter} from "next/navigation";
import CheckModal from "@/src/components/CheckModal";

const isTokenExpired = (token: string): boolean => {
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload.exp * 1000 < Date.now();
    } catch {
        return true;
    }
};

export default function AuthStatusBar() {
    const router = useRouter();

    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
    const [userId, setUserId] = useState<string>("유저");
    const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: '' });
    const [modal, setModal] = useState({ isOpen: false });

    // 토스트 메시지 노출 함수
    const showToast = (message: string) => {
        setToast({ show: true, message });
        // 3초 애니메이션이 끝난 후 show를 false로 변경
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
    };

    const checkAuth = useCallback(() => {
        const token = localStorage.getItem("token");
        const storedUserId = localStorage.getItem("userId");

        if (token && !isTokenExpired(token)) {
            setIsLoggedIn(true);
            setUserId(storedUserId || "유저");
        } else {
            setIsLoggedIn(false);
            setUserId("");
        }
    }, []);

    useEffect(() => {
        // 컴포넌트 마운트 시점에 로컬스토리지 값을 안전하게 읽어옴 (하이드레이션 에러 방지)
        // setTimeout으로 태스크 큐에 넘겨 동기적 연쇄 렌더링(Cascading Render) 경고 우회
        const timer = setTimeout(() => {
            checkAuth();
        }, 0);

        // 탭 포커스가 돌아올 때마다 재검증
        const handleFocus = () => checkAuth();

        // 다른 탭에서 로그인/로그아웃 시 동기화
        const handleStorage = (e: StorageEvent) => {
            if (e.key === "token" || e.key === "userId") {
                checkAuth();
            }
        };

        // bfcache 복원
        const handlePageShow = (e: PageTransitionEvent) => {
            if (e.persisted) checkAuth();
        };

        // api.ts에서 토큰 만료/무효 감지 시 발행하는 이벤트
        const handleAuthExpired = () => router.push("/login");

        window.addEventListener("focus", handleFocus);
        window.addEventListener("storage", handleStorage);
        window.addEventListener("pageshow", handlePageShow);
        window.addEventListener("auth:expired", handleAuthExpired);

        return () => {
            window.removeEventListener("focus", handleFocus);
            window.removeEventListener("storage", handleStorage);
            window.removeEventListener("pageshow", handlePageShow);
            window.removeEventListener("auth:expired", handleAuthExpired);
        };
    }, [checkAuth, router]);

    const handleLogout = async () => {
        try {
            const token = localStorage.getItem("token");
            if (token) await logout(token);
        } catch (error) {
            console.error("로그아웃 오류", error);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("userId");
            setModal({isOpen: false});
            showToast("로그아웃 되었습니다.");
            checkAuth();
            router.push("/");
        }
    };

    return (
        <div className="flex items-center gap-3 text-sm">
            {!isLoggedIn ? (
                <div className="flex items-center gap-4 text-white">
                    <Link href="/login" className="hover:text-blue-300 transition">로그인</Link>
                    <Link href="/signup" className="bg-blue-600 px-4 py-1.5 rounded-full hover:bg-blue-500 transition">회원가입</Link>
                </div>
            ) : (
                <div className="flex items-center gap-3 bg-[#0f1922] px-4 py-1.5 rounded-lg border border-[#3e4a5a]">
                    <Link href="/me" className="font-semibold text-gray-100 hover:underline">
                        {userId}
                    </Link>
                    <div className="w-[1px] h-4 bg-[#3e4a5a]"></div>
                    <button onClick={() => setModal({isOpen: true})} className="text-gray-300 hover:text-red-400 text-xs font-medium transition cursor-pointer">
                        로그아웃
                    </button>
                </div>
            )}
            {/* 토스트 메시지 UI */}
            {toast.show && (
                <div className="fixed bottom-8 right-8 z-50 bg-gray-800 text-white px-6 py-3 rounded-lg shadow-lg animate-toast-custom">
                    {toast.message}
                </div>
            )}
             <CheckModal isOpen={modal.isOpen} onClose={() => setModal({ isOpen: false })} onConfirm={handleLogout} message="정말로 로그아웃하시겠습니까?" />
        </div>
    );
}