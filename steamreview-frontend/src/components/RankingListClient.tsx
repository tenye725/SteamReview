"use client"

import { useEffect } from "react";
import { GameRankingRes } from "@/src/types/game";
import GameboxRank from "@/src/components/GameboxRank";

export default function RankingListClient({ initialData }: { initialData: GameRankingRes[] }) {
    const rankingList = initialData;

    useEffect(() => {
        const handlePageshow = (event: PageTransitionEvent) => {
            // persisted가 true면 브라우저 캐시에서 불러온 것임
            if (event.persisted) {
                window.location.reload(); // 강제 새로고침
            }
        };
        window.addEventListener("pageshow", handlePageshow);
        return () => window.removeEventListener("pageshow", handlePageshow);
    }, []);

    return (
        <ol>
            {rankingList.length === 0 ? (
                <div className="text-center text-gray-400 py-12 font-medium border border-dashed border-gray-200 rounded-xl bg-white">
                    집계된 리뷰가 없습니다.
                </div>
            ): (
            rankingList.map((item: GameRankingRes) => (
                <li key={item.game.appId}>
                    <GameboxRank data={item} />
                </li>
                ))
            )}
        </ol>
    );
}