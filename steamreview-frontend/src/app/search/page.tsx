import { searchGames } from "@/src/services/gameService";
import { Game } from "@/src/types/game";
import GameList from "./GameList";
import Header from "../../components/header/Header";

interface SearchPageProps {
    searchParams: Promise<{ term?: string; page?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
    const params = await searchParams;
    const searchTerm = params.term || '';
    const currentPage = parseInt(params.page || '1', 10);
    const itemsPerPage = 7;

    let searchResults: Game[] = [];

    if (searchTerm) {
        try {
            searchResults = await searchGames(searchTerm);
        } catch (error) {
            console.error("검색 중 에러 발생:", error);
        }
    }

    return (
        <>
            <Header />
            <div className="w-full min-h-screen bg-[#B0C4DE] py-12 px-8">
                <div className="max-w-[1000px] mx-auto font-sans text-[#1a1a1a]">
                    <h1 className="text-[1.75rem] font-bold mb-12 flex justify-between items-baseline m-0 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                        <span>
                            <span className="text-[#0070f3] font-black">{`"${searchTerm}"`}</span> 조회 결과
                        </span>
                        <span className="text-[1.1rem] text-gray-500 font-normal">- {searchResults.length}건</span>
                    </h1>

                    {searchResults.length === 0 ? (
                        <div className="text-center text-gray-400 mt-20 border border-dashed border-gray-300 p-12 rounded-xl bg-white shadow-sm">
                            <p className="text-[1.1rem] mb-2 m-0">{`"${searchTerm}"`}에 대한 검색 결과가 없습니다.</p>
                        </div>
                    ) : (
                        // 리스트 렌더링 및 페이지네이션을 담당할 클라이언트 컴포넌트 호출
                        <GameList
                            initialResults={searchResults}
                            searchTerm={searchTerm}
                            currentPage={currentPage}
                            itemsPerPage={itemsPerPage}
                        />
                    )}
                </div>
            </div>
        </>
    );
}