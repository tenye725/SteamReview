"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function GoodbyePage() {
    const router = useRouter();
    // 💡 1. 남은 시간을 관리할 상태 추가 (초기값 3)
    const [timeLeft, setTimeLeft] = useState(3);

    useEffect(() => {
        // 💡 2. 1초마다 실행되는 인터벌 설정
        const interval = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval); // 0이 되면 인터벌 중지
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        // 컴포넌트 언마운트 시 인터벌 정리
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (timeLeft === 0) {
            router.push("/");
        }
    }, [timeLeft, router]);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">탈퇴가 완료되었습니다.</h1>
            {/* 💡 3. 상태값을 반영하여 메시지 실시간 업데이트 */}
            <p className="text-gray-600 mb-8">{timeLeft}초 후 메인 페이지로 이동합니다.</p>
        </div>
    );
}