// components/CapybaraLoading.tsx
import './CapybaraLoading.css'; // 아래 2단계에서 만들 CSS 파일

export default function CapybaraLoading() {
    return (
        <div className="flex flex-col items-center justify-center h-64 p-4">
            <div className="capybaraloader scale-50">
                <div className="capybara">
                    <div className="capy"></div>
                    <div className="capyleg"></div>
                    <div className="capyleg2"></div>
                    <div className="capyleg2"></div>
                    <div className="capyhead">
                        <div className="capyear"><div className="capyear2"></div></div>
                        <div className="capyear"><div className="capyear2"></div></div>
                        <div className="capymouth">
                            <div className="capylips"></div>
                            <div className="capylips"></div>
                        </div>
                        <div className="capyeye"></div>
                        <div className="capyeye"></div>
                    </div>
                </div>
                <div className="loader">
                    <div className="loaderline"></div>
                </div>
            </div>
            <p className="mt-4 text-sm font-bold text-gray-600 animate-pulse">요약 중입니다...</p>
        </div>
    );
}