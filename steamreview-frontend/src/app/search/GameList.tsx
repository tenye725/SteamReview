import Link from "next/link";
import { Game } from "@/src/types/game";

interface GameListProps {
    initialResults: Game[];
    searchTerm: string;
    currentPage: number;
    itemsPerPage: number;
}

export default function GameList({ initialResults, searchTerm, currentPage, itemsPerPage }: GameListProps) {
    const startPage = (currentPage - 1) * itemsPerPage;
    const endPage = startPage + itemsPerPage;

    // 상단에서 미리 replace하지 않고 원본 객체를 그대로 슬라이싱합니다.
    const pagedResults = initialResults.slice(startPage, endPage);
    const totalPages = Math.ceil(initialResults.length / itemsPerPage);
    const hasMore = initialResults.length > endPage;

    // 페이지 번호 계산 로직
    const visiblePageCount = 9;
    const half = Math.floor(visiblePageCount / 2);
    let startPageNum = Math.max(1, currentPage - half);
    let endPageNum = startPageNum + visiblePageCount - 1;
    if (endPageNum > totalPages) {
        endPageNum = totalPages;
        startPageNum = Math.max(1, endPageNum - visiblePageCount + 1);
    }

    return (
        <>
            <ul className="list-none p-0 mt-8 flex flex-col gap-6 m-0">
                {pagedResults.map((game) => (
                    <li key={game.appId} className="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                        <Link href={"/games/" + game.appId} className="flex flex-row no-underline text-inherit">
                            <div className="relative w-[231px] h-[87px] overflow-hidden rounded-l-2xl shrink-0 bg-[#1a1a1a] flex items-center justify-center">
                                {game.logoUrl ? (
                                <img
                                    src={game.logoUrl}
                                    alt={game.title}
                                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                                />
                                ) : (
                                    <div className="text-xs text-gray-400">NO IMAGE</div>
                                )}
                            </div>
                            <div className="px-8 flex flex-col justify-center grow">
                                <h3 className="text-[1.4rem] font-bold m-0 mb-2 text-gray-800 group-hover:text-blue-700 transition-colors">
                                    {game.title}
                                </h3>
                                <p className="text-[0.95rem] text-[#777777] m-0 font-medium">Steam AppID: {game.appId}</p>
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>

            {/* 페이지네이션 생략 (기존 로직 유지) */}
            <div className="mt-12 flex flex-col items-center gap-6">
                <div className="flex justify-center items-center gap-2 sm:gap-3 flex-wrap">
                    {currentPage > 1 ? (
                        <Link href={`/search?term=${searchTerm}&page=1`} className="px-3 py-2 bg-white text-gray-700 font-bold rounded-xl border border-gray-200 shadow-sm hover:bg-gray-50 no-underline transition-colors text-xs">
                            처음
                        </Link>
                    ) : (
                        <button disabled className="px-3 py-2 bg-gray-100 text-gray-300 font-bold rounded-xl border border-gray-200 cursor-not-allowed text-xs">처음</button>
                    )}

                    {/* 이전 */}
                    {currentPage > 1 ? (
                        <Link href={`/search?term=${searchTerm}&page=${currentPage - 1}`} className="px-3 py-2 bg-white text-gray-700 font-bold rounded-xl border border-gray-200 shadow-sm hover:bg-gray-50 no-underline transition-colors text-xs">
                            ◀ 이전
                        </Link>
                    ) : (
                        <button disabled className="px-3 py-2 bg-gray-100 text-gray-300 font-bold rounded-xl border border-gray-200 cursor-not-allowed text-xs">◀ 이전</button>
                    )}

                    {/* 번호 */}
                    {totalPages > 1 && Array.from({ length: endPageNum - startPageNum + 1 }, (_, index) => startPageNum + index).map((pageNum) => {
                        const isCurrent = pageNum === currentPage;
                        return (
                            <Link key={pageNum} href={`/search?term=${searchTerm}&page=${pageNum}`} className={`w-9 h-9 flex items-center justify-center font-bold rounded-xl border no-underline transition-all text-sm ${isCurrent ? "bg-[#0070f3] text-white border-[#0070f3] shadow-md scale-105" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-blue-600"}`}>
                                {pageNum}
                            </Link>
                        );
                    })}

                    {/* 다음 */}
                    {hasMore ? (
                        <Link href={`/search?term=${searchTerm}&page=${currentPage + 1}`} className="px-3 py-2 bg-white text-gray-700 font-bold rounded-xl border border-gray-200 shadow-sm hover:bg-gray-50 no-underline transition-colors text-xs">
                            다음 ▶
                        </Link>
                    ) : (
                        <button disabled className="px-3 py-2 bg-gray-100 text-gray-300 font-bold rounded-xl border border-gray-200 cursor-not-allowed text-xs">다음 ▶</button>
                    )}

                    {/* 끝 */}
                    {hasMore ? (
                        <Link href={`/search?term=${searchTerm}&page=${totalPages}`} className="px-3 py-2 bg-white text-gray-700 font-bold rounded-xl border border-gray-200 shadow-sm hover:bg-gray-50 no-underline transition-colors text-xs">
                            끝
                        </Link>
                    ) : (
                        <button disabled className="px-3 py-2 bg-gray-100 text-gray-300 font-bold rounded-xl border border-gray-200 cursor-not-allowed text-xs">끝</button>
                    )}
                </div>
            </div>
        </>
    );
}