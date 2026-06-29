import {CommentReq, CommentRes} from "@/src/types/comment";
import {apiFetch, getAuthHeaders} from "@/src/services/api";


const BASE_URL = typeof window === 'undefined'
  ? (process.env.SERVER_API_URL || 'http://localhost:8080')                // 🚨 서버 사이드용 내부망 주소
  : (process.env.NEXT_PUBLIC_API_URL || "");          // 🚨 브라우저용 프록시 상대 경로

// 게임에 달린 댓글 조회
export async function getComments(gameId:number):Promise<CommentRes[]>{
    return apiFetch(`${BASE_URL}/api/games/${gameId}/reviews`, {
        method: "GET",
        cache: "no-cache"
    });
}

// 댓글 작성
export async function postComment(gameId: number, content: string, gameName: string, token: string) {
    const body: CommentReq = {
        content: content,
        gameName: gameName
    };

    return apiFetch(`${BASE_URL}/api/games/${gameId}/reviews`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(body)
    });
}

// 내가 작성한 댓글 조회
export async function getMyComments(token: string):Promise<CommentRes[]> {
    return apiFetch(`${BASE_URL}/api/users/me/reviews`, {
        method: 'GET',
        headers: getAuthHeaders(token)
    });
}

// 댓글 수정
export async function updateComment(gameId: number, reviewId: number, content: string, gameName: string, token: string) {
    const body: CommentReq = {
        content: content,
        gameName: gameName
    };

    return apiFetch(`${BASE_URL}/api/games/${gameId}/reviews/${reviewId}`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify(body)
    });
}

// 댓글 삭제
export async function deleteComment(gameId: number, reviewId: number, token: string) {
    return apiFetch(`${BASE_URL}/api/games/${gameId}/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: { "Authorization": `Bearer ${token}` }
    });
}