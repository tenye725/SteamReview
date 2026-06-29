"use client";

import { useState } from "react";
import { postComment } from "@/src/services/commentService";
import { useRouter } from "next/navigation";

export default function CommentForm({ gameId, gameName }: { gameId: number, gameName: string }) {
    const [content, setContent] = useState("");
    const router = useRouter();

    //토스트 UI
    const [toast, setToast] = useState<{ show: boolean; message: string; isError?: boolean }>({
        show: false, message: '', isError: false
    });

    const showToast = (message: string, isError: boolean = false) => {
        setToast({ show: true, message, isError });
        setTimeout(() => setToast({ show: false, message: '', isError: false }), 3000);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const token = localStorage.getItem("token");
        if (!token) {
            showToast("로그인이 필요합니다.", true);
            return;
        }

        // 프론트 1차 검증 (백엔드도 동일하게 1000자 제한)
        if (content.trim().length === 0) {
            showToast("댓글 내용을 입력해주세요.", true);
            return;
        }
        if (content.length > 1000) {
            showToast("댓글은 1000자 이내로 작성해주세요.", true);
            return;
        }

        try {
            await postComment(gameId, content, gameName, token);
            setContent(""); // 입력창 초기화
            showToast("댓글이 작성되었습니다."); // 성공 알림 추가
            router.refresh(); // 서버 컴포넌트인 부모 페이지를 새로고침하여 댓글 리스트 즉시 반영
        } catch (error) {
            showToast("댓글 작성에 실패했습니다.", true);
        }
    };

    return (
        <>
            <form onSubmit={handleSubmit} className="flex gap-2 mb-8">
                <input
                    className="flex-1 p-3 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-[#1b2838]"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="댓글을 1000자 이내로 작성해 보세요..."
                    maxLength={1000}
                    required
                />
                <button
                    type="submit"
                    className="px-6 py-2 bg-[#1b2838] text-white rounded font-bold hover:bg-[#2a3d53] transition-colors cursor-pointer"
                >
                    작성
                </button>
            </form>

            {toast.show && (
                <div className={`fixed bottom-8 right-8 z-50 text-white px-6 py-3 rounded-lg shadow-lg animate-toast-custom font-medium transition-colors duration-300
                    ${toast.isError ? 'bg-red-500' : 'bg-gray-800'}`}>
                    {toast.message}
                </div>
            )}
        </>
    );
}