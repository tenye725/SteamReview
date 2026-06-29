"use client"

import Image from "next/image";
import { GameRankingRes } from "@/src/types/game";
import Link from "next/link";

const GameboxRank = ({ data }: { data: GameRankingRes }) => {
    const { rank, game, score } = data;

    // 순위에 따른 메달 색상 설정
    const getRankStyle = (rank: number) => {
        if (rank === 1) return "text-yellow-400 font-extrabold"; // 금색
        if (rank === 2) return "text-gray-400 font-bold";        // 은색
        if (rank === 3) return "text-amber-600 font-bold";       // 동색
        return "text-gray-500";
    };

    return (
        <Link href={"/games/" + game.appId}>
            <div className="group flex items-center p-4 my-3 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300">
                {/* 순위 표시 */}
                <div className={`w-16 text-center text-3xl ${getRankStyle(rank)}`}>
                    {rank}
                </div>

                {/* 이미지 */}
                <div className="relative w-[231px] h-[87px] overflow-hidden rounded-lg border border-gray-100 shrink-0">
                    {game.logoUrl ? (
                        <Image
                            src={game.logoUrl}
                            alt={game.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center bg-gray-100 text-xs text-gray-400">NO IMAGE</div>
                    )}
                </div>

                {/* 내용 */}
                <div className="flex flex-col ml-6 flex-grow">
                    <div className="text-xl font-bold text-gray-800 hover:text-blue-700 transition">
                        {game.title}
                    </div>
                    <div className="mt-2 text-sm text-gray-500 font-medium">조회수: {score.toLocaleString()}</div>
                </div>
            </div>
        </Link>
    );
};

export default GameboxRank;