import {GameRankingRes, Game, GameDetail, ReviewData} from "@/src/types/game";
import {apiFetch} from "@/src/services/api";

const BASE_URL = typeof window === 'undefined'
  ? (process.env.SERVER_API_URL || 'http://localhost:8080')                // 🚨 서버 사이드용 내부망 주소
  : (process.env.NEXT_PUBLIC_API_URL || "");          // 🚨 브라우저용 프록시 상대 경로


export async function getTopGame():Promise<GameRankingRes[]> {
    return apiFetch(`${BASE_URL}/api/games/ranking`, {
        method: "GET",
        cache: "no-cache"
    });
}

export async function searchGames(term: string): Promise<Game[]> {
    return apiFetch(`${BASE_URL}/api/games/search?term=${encodeURIComponent(term)}`, {
        method: "GET",
    });
}

export async function getGameDetail(appId: number): Promise<GameDetail> {
    return apiFetch(`${BASE_URL}/api/games/${appId}/detail`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
    });
}

export async function getReviewData(gameId: number): Promise<ReviewData> {
    return apiFetch(`${BASE_URL}/api/games/${gameId}/ai-summary`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store'
    });
}