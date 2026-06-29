import { getTopGame } from "@/src/services/gameService";
import RankingList from "./RankingList";
import Header from "@/src/components/header/Header";

export default async function Main() {
    const rankingList = await getTopGame();

    return (
        <>
            <Header />
            <div className="min-h-screen bg-[#B0C4DE] pb-12">
                <main className="max-w-[1000px] mx-auto p-4 sm:p-6">
                    {/* 타이틀 섹션: 깔끔한 라벨 + 메인 타이틀 구성 */}
                    <div className="mt-10 mb-8 flex flex-col gap-2">
                        <span className="text-sm font-bold text-[#4a6b8a] uppercase tracking-widest opacity-80">
                            Trending Now 🔥
                        </span>
                        <div className="flex items-end gap-3">
                            <h2 className="text-4xl font-black text-gray-900 tracking-tighter">
                                실시간 인기 게임
                            </h2>
                        </div>
                    </div>

                    {/* 카드 컨테이너: 배경색과 대비되는 흰색 반투명 레이어 효과 */}
                    <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-white/50">
                        <RankingList initialData={rankingList} />
                        <span className="text-gray-500 text-sm block mt-6">*매주 월요일 0시에 초기화됩니다</span>
                    </div>
                </main>
            </div>
        </>
    );
}