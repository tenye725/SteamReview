
// 게임 검색
export interface Game {
    appId: number;
    title: string;
    logoUrl: string;
    headerUrl: string;
}

// 인기 게임 랭킹
export interface GameRankingRes {
    rank: number;
    game: Game;
    score: number;
}

export interface GameDetail {
    game: Game;
    count: number;
}

export interface ReviewData {
    comment: string;
    overallReview: string;
    totalPositive: number;
    totalNegative: number;
    totalReviews: number;
}