"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteComment, updateComment } from "@/src/services/userService";
import CheckModal from "@/src/components/CheckModal"; // 💡 모달 컴포넌트를 올바른 경로로 임포트해 주세요.

export default function CommentList({ comments, gameId, gameName }: { comments: any[], gameId: number, gameName: string }) {
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editContent, setEditContent] = useState("");

    // 💡 1. 모달 관리를 위한 상태(State) 추가
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [commentIdToDelete, setCommentIdToDelete] = useState<number | null>(null);

    // 토스트 상태
    const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: '' });
    const router = useRouter();

    const showToast = (message: string) => {
        setToast({ show: true, message });
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
    };

    useEffect(() => {
        setCurrentUserId(localStorage.getItem("userId"));
    }, []);

    // 💡 2. 삭제 버튼을 눌렀을 때 실행되는 함수 (모달을 띄우고 삭제할 ID 기억)
    const handleOpenDeleteModal = (commentId: number) => {
        setCommentIdToDelete(commentId);
        setIsModalOpen(true);
    };

    // 💡 3. 모달에서 '확인'을 눌렀을 때 실제로 삭제를 수행하는 함수
    const handleConfirmDelete = async () => {
        if (commentIdToDelete == null) return;

        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            // 모달창부터 먼저 부드럽게 닫아줍니다.
            setIsModalOpen(false);

            await deleteComment(gameId, commentIdToDelete, token);
            showToast("댓글이 삭제되었습니다.");

            setTimeout(() => {
                router.refresh();
            }, 500);
        } catch (error) {
            showToast("삭제에 실패했습니다.");
        } finally {
            // 상태 초기화
            setCommentIdToDelete(null);
        }
    };

    const handleUpdate = async (commentId: number) => {
        const token = localStorage.getItem("token");
        if (!token) return;
        try {
            await updateComment(gameId, commentId, editContent, gameName, token);
            setEditingId(null);
            showToast("댓글이 수정되었습니다.");
            router.refresh();
        } catch (error) {
            showToast("수정에 실패했습니다.");
        }
    };

    return (
        <>
            <ul className="list-none p-0 m-0 flex flex-col gap-4">
                {comments.map((comment) => {
                    const isMyComment = currentUserId === String(comment.userId);
                    const isEditing = editingId === comment.commentId;
                    const created = new Date(comment.createdAt);
                    const updated = new Date(comment.updatedAt);
                    const isUpdated = updated.getTime() - created.getTime() > 0;
                    const displayDate = isUpdated ? updated.toLocaleDateString() : created.toLocaleDateString();

                    return (
                        <li key={comment.commentId} className="p-5 bg-gray-50/30 border border-gray-100 rounded-xl shadow-sm">
                            <div className="flex justify-between items-center mb-3">
                                <span className="font-bold text-gray-900">{comment.username}</span>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-gray-400 font-medium">
                                        {displayDate}
                                        {isUpdated && <span className="pl-1 ml-1 text-blue-500 font-bold">(수정됨)</span>}
                                    </span>
                                    {isMyComment && !isEditing && (
                                        <div className="flex gap-2">
                                            <button onClick={() => { setEditingId(comment.commentId); setEditContent(comment.content); }} className="text-xs text-gray-400 hover:text-blue-600 font-medium">수정</button>
                                            {/* 💡 4. 기존 confirm 대신 모달을 여는 함수로 교체 */}
                                            <button onClick={() => handleOpenDeleteModal(comment.commentId)} className="text-xs text-gray-400 hover:text-red-600 font-medium">삭제</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            {isEditing ? (
                                <div className="flex gap-2">
                                    <input
                                        value={editContent}
                                        onChange={(e) => setEditContent(e.target.value)}
                                        /* 💡 키보드 Enter, ESC 감지 이벤트 핸들러 추가 */
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault(); // 엔터 입력 시 발생할 수 있는 브라우저 기본 폼 제출 동작 방지
                                                handleUpdate(comment.commentId);
                                            } else if (e.key === "Escape") {
                                                setEditingId(null); // 취소 동작 수행
                                            }
                                        }}
                                        className="flex-1 p-2 border border-blue-300 rounded-lg text-sm outline-none"
                                        autoFocus // 💡 수정 버튼 누르자마자 따로 안 찍어도 키보드 타이핑이 바로 먹히도록 포커스 고정!
                                    />
                                    <button onClick={() => handleUpdate(comment.commentId)} className="text-xs font-bold text-blue-600">저장</button>
                                    <button onClick={() => setEditingId(null)} className="text-xs text-gray-400 font-bold">취소</button>
                                </div>
                            ) : (
                                <p className="m-0 text-gray-700 text-sm leading-relaxed font-medium">{comment.content}</p>
                            )}
                        </li>
                    );
                })}
            </ul>

            {/* 💡 5. 내가 만든 이쁜 커스텀 확인 모달 장착! */}
            <CheckModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setCommentIdToDelete(null); }}
                onConfirm={handleConfirmDelete}
                message="정말로 삭제하시겠습니까?"
            />

            {/* 토스트 UI */}
            {toast.show && (
                <div className="fixed bottom-8 right-8 z-50 bg-gray-800 text-white px-6 py-3 rounded-lg shadow-lg animate-toast-custom">
                    {toast.message}
                </div>
            )}
        </>
    );
}