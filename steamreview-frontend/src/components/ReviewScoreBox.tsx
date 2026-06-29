
type ReviewSummary = {
    total_positive: number;     //긍정 리뷰 수
    total_negative: number;     //부정 리뷰 수
    total_reviews: number;      //전체 리뷰 수
    review_score_desc: string;  //리뷰 텍스트 ("압도적으로 긍정적")
};

export default function ReviewScoreBox({ reviewSummary }: { reviewSummary: ReviewSummary | null }) {
    if (!reviewSummary) return <p className="text-gray-400 text-sm">리뷰 데이터 없음</p>;

    const positiveRate = reviewSummary.total_reviews > 0
        ? Math.round((reviewSummary.total_positive / reviewSummary.total_reviews) * 100)
        : 0;

    const getScoreColor = (desc: string): string => {
        if (desc.includes("긍정적")) return "text-blue-500";
        if (desc.includes("부정적")) return "text-red-500";
        if (desc.includes("복합적")) return "text-orange-500";
        return "text-black";
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm font-semibold text-gray-700">
                <span> 👍 {reviewSummary.total_positive.toLocaleString()} </span>
                <span className={`mx-5 ${getScoreColor(reviewSummary.review_score_desc)}`}>
                    {reviewSummary.review_score_desc}
                </span>
                <span> 👎 {reviewSummary.total_negative.toLocaleString()} </span>
            </div>
            <div className="w-full h-3 bg-red-200 rounded-full overflow-hidden">
                <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-700"
                    style={{ width: `${positiveRate}%` }} //긍부정 %
                />
            </div>
            {/*<p className="text-center text-xs text-gray-400">*/}
            {/*    전체 {reviewSummary.total_reviews.toLocaleString()}개 리뷰 중 {positiveRate}% 긍정*/}
            {/*</p>*/}
        </div>
    );
}