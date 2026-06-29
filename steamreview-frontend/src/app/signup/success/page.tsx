import Link from "next/link";

export default function SignupSuccessPage() {
    return (
        <>
            <div className="flex flex-col items-center justify-start pt-30 min-h-screen bg-gray-50 px-4">
                <div className="bg-white p-10 rounded-3xl shadow-lg border border-gray-100 text-center max-w-sm w-full">
                    {/* 환영 아이콘 영역 */}
                    <div className="text-5xl mb-6">🎉</div>

                    <h1 className="text-2xl font-black text-gray-900 mb-3">가입을 환영합니다!</h1>
                    <p className="text-gray-600 mb-8 leading-relaxed">
                        이제 모든 준비가 끝났습니다.<br />
                        로그인 후 서비스를 마음껏 이용해 보세요.
                    </p>

                    <Link
                        href="/login"
                        className="block w-full py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-500 transition-all shadow-md active:scale-95"
                    >
                        로그인하러 가기
                    </Link>
                </div>
            </div>
        </>
    );
}