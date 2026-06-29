import { GameRankingRes } from "@/src/types/game";
import GameboxRank from "@/src/app/(home)/GameboxRank";

export default function RankingList({ initialData }: { initialData: GameRankingRes[] }) {
    const rankingList = initialData;

    return (
        <ol>
            {rankingList.length === 0 ? (
                <div className="text-center text-gray-400 py-12 font-medium border border-dashed border-gray-200 rounded-xl bg-white">
                    집계된 리뷰가 없습니다.
                </div>
            ) : (
                rankingList.map((item: GameRankingRes) => (
                    <li key={item.game.appId}>
                        <GameboxRank data={item} />
                    </li>
                ))
            )}
        </ol>
    );
}