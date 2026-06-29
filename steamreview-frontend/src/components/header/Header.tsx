"use client"

import AuthStatusBar from "@/src/components/header/AuthStatusBar";
import SearchBar from "@/src/components/header/SearchBar";
import logo from "@/public/logo.png";
import Image from "next/image";
import {useRouter} from "next/navigation";

export default function Header() {
    const router = useRouter();
    const gotoMain = () => {
        router.push("/");
    }

    return (
        <header className="w-full bg-[#1b2838] border-b border-[#3e4a5a] shadow-lg">
            {/* 로고와 검색창, 사용자 영역의 전체적인 레이아웃 간격 조절 */}
            <div className="max-w-[1200px] mx-auto flex items-center justify-between p-4 h-20 gap-8">
                {/* 1. 로고: 왼쪽 배치 */}
                <div className="relative w-[180px] h-[55px] cursor-pointer" onClick={gotoMain}>
                    <Image src={logo} alt="logo" fill className="object-contain" unoptimized/>
                </div>

                {/* 2. 검색창: 로고 옆 적당한 간격을 두고 중앙 위치 */}
                <SearchBar/>

                {/* 3. 사용자 정보 영역: 오른쪽 끝 배치 */}
                <div className="flex items-center flex-shrink-0">
                    <AuthStatusBar />
                </div>
            </div>
        </header>
    );
}