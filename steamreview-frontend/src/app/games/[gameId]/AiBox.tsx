"use client";

import {useEffect, useState} from "react";
import CapybaraLoading from "@/src/components/CapybaraLoading";
import {getReviewData} from "@/src/services/gameService";
import ReviewScoreBox from "./ReviewScoreBox";
import {ReviewData} from "@/src/types/game";

export default function AiBox({ gameId }: { gameId: number }) {
    const [isLoading, setIsLoading] = useState(true);
    const [summary, setSummary] = useState<string>("");
    const [reviewData, setReviewData] = useState<ReviewData | null>(null);

    useEffect(() => {
        let cancelled = false;
        let timer: ReturnType<typeof setInterval>;

        const fetchAndAnimate = async () => {
            setIsLoading(true);
            setSummary("");
            setReviewData(null);

            const data = await getReviewData(gameId);
            if (cancelled) return;

            setReviewData(data);
            setIsLoading(false);

            let i = 0;
            timer = setInterval(() => {
                if (cancelled) {
                    clearInterval(timer);
                    return;
                }
                if (i < data.comment.length) {
                    const char = data.comment.charAt(i);
                    setSummary((prev) => prev + char);
                    i++;
                } else {
                    clearInterval(timer);
                }
            }, 3);
        };

        fetchAndAnimate();

        const handlePageShow = (e: PageTransitionEvent) => {
            if (e.persisted) {
                cancelled = false;
                fetchAndAnimate();
            }
        };

        window.addEventListener("pageshow", handlePageShow);

        return () => {
            cancelled = true;
            clearInterval(timer);
            window.removeEventListener("pageshow", handlePageShow);
        };
    }, [gameId]);


    if (isLoading)
        return <CapybaraLoading />;

    return (
        <>
            <div className="flex justify-between items-start mb-6">
                <h3 className="m-0 text-xl font-bold text-gray-900 mt-4">AI 리뷰 요약</h3>
                <ReviewScoreBox reviewSummary={{
                    total_positive: reviewData!.totalPositive,
                    total_negative: reviewData!.totalNegative,
                    total_reviews: reviewData!.totalReviews,
                    review_score_desc: reviewData!.overallReview
                }}/>
            </div>
            <p className="leading-[1.8] text-gray-700 whitespace-pre-line m-0 font-medium">
                {summary}
            </p>
        </>
    );
}