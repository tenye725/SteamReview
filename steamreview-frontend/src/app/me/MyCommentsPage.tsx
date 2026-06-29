"use client";

import { useEffect, useState } from 'react';
import { getMyComments, deleteComment, updateComment } from "@/src/services/commentService";
import Link from "next/link";
import CheckModal from "@/src/components/CheckModal";
import {CommentRes} from "@/src/types/comment";

export default function MyCommentsPage() {
    const [comments, setComments] = useState<CommentRes[]>([]);
    const [modal, setModal] = useState({ isOpen: false, target: null as CommentRes | null });

    // 토스트 메시지 상태
    const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: '' });

    const [editingId, setEditingId] = useState<number | null>(null);
    const [editContent, setEditContent] = useState('');

    // 토스트 메시지 노출 함수
    const showToast = (message: string) => {
        setToast({ show: true, message });
        // 3초 애니메이션이 끝난 후 show를 false로 변경
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
    };

    useEffect(() => {
        const loadComments = async () => {
            const token = localStorage.getItem("token");
            if (!token)
                return;
            try {
                const data = await getMyComments(token);
                setComments(data);
            } catch (error) {
                showToast("댓글을 불러오는 데 실패했습니다.")
            }

        };
        loadComments();
    }, []);

    const handleDelete = async () => {
        if (!modal.target)
            return;
        const targetId = modal.target.commentId;
        const token = localStorage.getItem("token");

        try {
            await deleteComment(modal.target.gameId, targetId, token!);
            setComments(comments.filter(c => (c.commentId !== targetId)));
            setModal({ isOpen: false, target: null });
            showToast("댓글이 삭제되었습니다.");
        } catch (error) {
            showToast("삭제에 실패했습니다.");
        }
    };

    const handleUpdate = async (comment: CommentRes) => {
        const token = localStorage.getItem("token");
        const targetId = comment.commentId;

        if (editContent.trim().length === 0) {
            showToast("댓글 내용을 입력해주세요.");
            return;
        }
        if (editContent.length > 1000) {
            showToast("댓글은 1000자 이내로 작성해주세요.");
            return;
        }

        try {
            await updateComment(comment.gameId, targetId, editContent, comment.gameName, token!);
            setComments(comments.map(c =>
               c.commentId === targetId ? { ...c, content: editContent } : c
            ));
        } catch (error) {
            showToast("댓글 수정에 실패했습니다.");
        }
        setEditingId(null);
        showToast("댓글이 수정되었습니다.");
    };

    return (
        <>
            <main className="flex justify-center p-10">
                <div className="w-full max-w-4xl">
                    <h1 className="text-2xl font-bold mb-6">내 댓글 관리</h1>

                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                        {comments.length > 0 ? (
                            comments.map((comment) => {
                                const currentId = comment.commentId;
                                const isEditing = editingId === currentId;

                                return (
                                    <div key={currentId} className="flex items-center gap-6 px-6 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition">
                                        <div className="text-sm font-bold text-blue-600 w-40 flex-shrink-0">{comment.gameName}</div>
                                        {isEditing ? (
                                            <div className="flex-1 flex gap-2">
                                                <input
                                                    className="flex-1 p-2 border border-blue-300 rounded-lg outline-none"
                                                    value={editContent} onChange={(e) => setEditContent(e.target.value)}
                                                    placeholder="댓글을 1000자 이내로 수정해 주세요..."
                                                    maxLength={1000}
                                                />
                                                <button onClick={() => handleUpdate(comment)} className="text-sm text-blue-600 font-bold px-2 cursor-pointer">저장</button>
                                                <button onClick={() => setEditingId(null)} className="text-sm text-gray-400 font-bold px-2 cursor-pointer">취소</button>
                                            </div>
                                        ) : (
                                            <Link href={`/games/${comment.gameId}`} className="flex-1 min-w-0 group">
                                                <p className="text-gray-700 text-sm truncate">{comment.content}</p>
                                            </Link>
                                        )}
                                        <div className="text-xs text-gray-400 w-24 text-right flex-shrink-0">
                                            {new Date(comment.createdAt).toLocaleDateString()}
                                        </div>
                                        {!isEditing && (
                                            <div className="flex gap-3 w-28 justify-end flex-shrink-0">
                                                <button onClick={() => { setEditingId(currentId); setEditContent(comment.content); }} className="text-xs text-gray-400 hover:text-blue-600 font-medium cursor-pointer">수정</button>
                                                <button onClick={() => setModal({ isOpen: true, target: comment })} className="text-xs text-gray-400 hover:text-red-600 font-medium cursor-pointer">삭제</button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center py-10 text-gray-500 text-sm">작성하신 댓글이 없습니다.</div>
                        )}
                    </div>
                </div>
            </main>

            {/* 토스트 메시지 UI */}
            {toast.show && (
                <div className="fixed bottom-8 right-8 z-50 bg-gray-800 text-white px-6 py-3 rounded-lg shadow-lg animate-toast-custom">
                    {toast.message}
                </div>
            )}

            <CheckModal isOpen={modal.isOpen} onClose={() => setModal({ ...modal, isOpen: false })} onConfirm={handleDelete} message="정말로 삭제하시겠습니까?" />
        </>
    );
}