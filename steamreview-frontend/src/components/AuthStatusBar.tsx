"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {logout} from "@/src/services/userService";

const isTokenExpired = (token: string): boolean => {
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload.exp * 1000 < Date.now();
    } catch {
        return true;
    }
};

export default function AuthStatusBar() {
    const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
    const [userName, setUserName] = useState<string>("");

    // const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: '' });

    const checkAuth = useCallback(() => {
        const token = localStorage.getItem("token");
        const storedName = localStorage.getItem("userId");

        if (token && !isTokenExpired(token)) {
            setIsLoggedIn(true);
            setUserName(storedName || "유저");
        } else {
            setIsLoggedIn(false);
            setUserName("");
        }
    }, []);

    useEffect(() => {
        checkAuth();

        const handlePageShow = (e: PageTransitionEvent) => {
            if (e.persisted) {
                checkAuth();
            }
        };

        window.addEventListener("pageshow", handlePageShow);

        return () => {
            window.removeEventListener("pageshow", handlePageShow);
        };
    }, [checkAuth]);

    const handleLogout = async () => {
        try {
            await logout(localStorage.getItem("token")!);
        } catch (error) {
            console.error("로그아웃 과정에서 오류가 발생했으나 세션을 정리합니다.", error);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("userId");
            window.location.href = "/";
        }
    };

    if (isLoggedIn === null) {
        return <div className="flex gap-4 text-[0.95rem] items-center m-0">&nbsp;</div>;
    }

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
                        {userName}
                    </Link>
                    <div className="w-[1px] h-4 bg-[#3e4a5a]"></div>
                    <button onClick={handleLogout} className="text-gray-300 hover:text-red-400 text-xs font-medium transition">
                        로그아웃
                    </button>
                </div>
            )}
        </div>
    );
}