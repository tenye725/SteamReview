"use client";

import Link from "next/link";
import AuthStatusBar from "@/src/components/AuthStatusBar";
import {useSearchParams} from "next/navigation";

export default function Header() {

    const searchParams =useSearchParams();
    const searchTerm = searchParams.get("term") || "";

    return (
        <header className="w-full bg-[#1b2838] border-b border-[#3e4a5a] shadow-lg">
            {/* 로고와 검색창, 사용자 영역의 전체적인 레이아웃 간격 조절 */}
            <div className="max-w-[1200px] mx-auto flex items-center justify-between p-4 h-20 gap-8">

                {/* 1. 로고: 왼쪽 배치 (flex-shrink-0으로 로고 크기 유지) */}
                <Link
                    href="/"
                    className="flex-shrink-0 text-2xl font-bold border 1px soild white italic tracking-tighter text-white bg-black px-5 py-1.5 rounded shadow-lg hover:opacity-90 transition"
                >
                    SteamScope
                </Link>

                {/* 2. 검색창: 로고 옆 적당한 간격을 두고 중앙 위치 */}
                <form action="/search" method="GET" className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden flex-grow max-w-2xl shadow-inner">
                    <input
                        type="text"
                        name="term"
                        key={searchTerm}
                        defaultValue={searchTerm}
                        placeholder="게임 이름을 검색하세요..."
                        className="flex-1 px-4 py-2 outline-none bg-white text-gray-800 placeholder-gray-400"
                        required
                    />
                    <button type="submit" className="px-4 py-2 bg-gray-100 text-gray-600 hover:bg-gray-200 transition border-l border-gray-300">
                        🔍
                    </button>
                </form>

                {/* 3. 사용자 정보 영역: 오른쪽 끝 배치 */}
                <div className="flex items-center flex-shrink-0">
                    <AuthStatusBar />
                </div>
            </div>
        </header>
    );
}