import { useEffect } from "react";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    message: string;
}

export default function CheckModal({ isOpen, onClose, onConfirm, message }: ModalProps) {

    // 💡 모달이 열려 있을 때 브라우저 전체의 키보드 이벤트를 감지하는 이펙트
    useEffect(() => {
        if (!isOpen) return; // 모달이 닫혀 있으면 아무것도 안 함

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Enter") {
                e.preventDefault();
                onConfirm(); // 엔터 치면 확인 실행
            } else if (e.key === "Escape") {
                onClose(); // ESC 누르면 취소/닫기 실행
            }
        };

        // 브라우저 전체창에 키보드 이벤트 등록
        window.addEventListener("keydown", handleKeyDown);

        // 🔥 중요: 모달이 사라지거나 닫힐 때는 이벤트를 청소(Clean-up)해 줍니다.
        // 이걸 안 해주면 화면이 바뀌어도 백그라운드에서 엔터/ESC가 계속 감지될 수 있어요!
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, onConfirm, onClose]); // 디펜던시 배열 설정

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* 배경 흐림 효과 */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            ></div>

            {/* 모달 박스 */}
            <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 transform transition-all">
                <h3 className="text-lg font-bold text-gray-900 mb-2">알림</h3>
                <p className="text-gray-600 mb-8">{message}</p>

                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors cursor-pointer"
                    >
                        취소
                    </button>
                    <button
                        onClick={() => { onConfirm(); }}
                        className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
                    >
                        확인
                    </button>
                </div>
            </div>
        </div>
    );
}