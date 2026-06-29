import Header from "../../../components/header/Header";

export default function AuthLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex flex-col items-center">
            {/* 공통 헤더 */}
            <Header />
            {/* justify-start로 변경하여 상단 정렬, pt-20으로 상단 여백 조절 */}
            <main className="w-full flex flex-col items-center justify-start pt-20 px-6">
                <div className="w-full max-w-xl">
                    {children}
                </div>
            </main>
        </div>
    );
}