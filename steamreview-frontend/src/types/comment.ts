//CommonRes
export interface CommentRes {
    commentId: number;
    gameId: number;
    gameName: string;
    userId: string;     // 유저 아이디
    username: string;   // 유저 이름
    content: string;
    createdAt: string;
    updatedAt: string;
}

export interface CommentReq {
    content: string;
    gameName: string;
}