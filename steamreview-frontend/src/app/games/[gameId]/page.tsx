import { getComments } from "@/src/services/commentService";
import CommentForm from "./CommentForm";
import CommentList from "./CommentList";
import Header from "../../../components/header/Header";
import {getGameDetail} from "@/src/services/gameService";
import BackButton from "./BackButton";
import AiBox from "@/src/app/games/[gameId]/AiBox";

export default async function GameDetailPage({ params }: {
    params: Promise<{ gameId: string }>;
}) {
    const { gameId } = await params;
    const appId = parseInt(gameId);
    const comments = await getComments(appId);
    const gameInfo = await getGameDetail(appId);

    return (
        <>
            <Header />
            <div className="w-full min-h-screen bg-[#B0C4DE] py-12 px-4">
                <div className="max-w-[900px] mx-auto p-8 font-sans bg-white rounded-2xl shadow-md border border-gray-200">
                    <BackButton/>
                    <section className="flex flex-col sm:flex-row gap-8 mb-8">
                        {/* 이미지 영역 */}
                        <div className="w-full sm:w-[368px] h-[172px] bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center shrink-0 border border-gray-200 shadow-inner relative">
                            {/* 원래 이미지 크기는 460*215이지만 부모 박스(0.8배 크기)에 맞춰 유연하게 렌더링 */}
                            <img
                                src={gameInfo.game.headerUrl}
                                alt={gameInfo.game.title}
                                className="w-full h-full object-cover block"
                            />
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-2">
                            <div>
                                <h1 className="text-3xl m-0 font-black text-gray-900 tracking-tight">{gameInfo.game.title}</h1>
                                <p className="text-gray-400 mt-2 text-sm font-medium">Steam AppID: {appId}</p>
                            </div>
                            <div className="mt-4 flex flex-col gap-3">
                                <p className="text-gray-600 m-0 text-sm font-semibold flex items-center gap-2">
                                    조회수: {gameInfo.count}
                                </p>
                                <a
                                    href={"https://store.steampowered.com/app/" + appId}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-block w-full sm:w-fit px-6 py-3 bg-[#1b2838] text-white rounded-xl font-bold text-sm text-center hover:bg-[#233449] transition-all shadow-sm"
                                >
                                    Steam Page 이동
                                </a>
                            </div>
                        </div>
                    </section>
                    <section className="bg-gray-50/80 px-8 pb-8 pt-6 rounded-2xl mb-12 border border-gray-100 shadow-inner">
                        <AiBox gameId={appId} />
                    </section>

                    <section className="mt-8">
                        <h2 className="border-b border-gray-100 pb-3 text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <span>댓글</span>
                            <span className="text-blue-600 text-base">({comments.length})</span>
                        </h2>

                        <CommentForm gameId={appId} gameName={gameInfo.game.title}/>

                        {comments.length === 0 ? (
                            <div className="p-12 text-center text-gray-400 font-medium border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                                첫 댓글을 남겨주세요!
                            </div>
                        ) : (
                            <CommentList comments={comments} gameId={appId} gameName={gameInfo.game.title} />
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}