"use client";

import { useState } from "react";
import { postComment } from "@/src/services/commentService";
import { useRouter } from "next/navigation";

export default function CommentForm({ gameId, gameName }: { gameId: number, gameName: string }) {
    const [content, setContent] = useState("");
    const router = useRouter();

    //토스트 UI 추가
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

        try {
            await postComment(gameId, content, gameName, token);
            setContent("");
            showToast("댓글이 성공적으로 작성되었습니다."); // 성공 알림 추가
            router.refresh();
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
                    placeholder="댓글을 작성해 보세요..."
                    required
                />
                <button type="submit" className="px-6 py-2 bg-[#1b2838] text-white rounded font-bold hover:bg-[#2a3d53] transition-colors">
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