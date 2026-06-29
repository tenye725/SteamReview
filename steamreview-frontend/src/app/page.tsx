import { getTopGame } from "@/src/services/gameService";
import RankingListClient from "@/src/components/RankingListClient";
import Header from "@/src/components/Header";

export default async function Main() {
    const rankingList = await getTopGame();

    return (
        <>
            <Header />
            <div className="min-h-screen bg-[#B0C4DE] pb-12">
                <main className="max-w-[1000px] mx-auto p-4">
                    <div className="mt-8 mb-6">
                        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">실시간 인기 게임</h2>
                    </div>
                    <div>
                        <RankingListClient initialData={rankingList} />
                    </div>
                </main>
            </div>
        </>
    );
}