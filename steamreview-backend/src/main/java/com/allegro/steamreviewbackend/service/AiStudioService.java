package com.allegro.steamreviewbackend.service;

import com.allegro.steamreviewbackend.exception.ErrorCode;
import com.allegro.steamreviewbackend.exception.InternalServerException;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AiStudioService {
    private final ChatModel chatModel;

    private final String systemPrompt =
            """
            입력값으로 JSON 형식의 Steam 게임 평가 통계와 리뷰 목록이 제공됩니다.
            다음 지침에 따라 200자 이상 400자 이하의 한국어로 요약해 주세요.
            
            [데이터 설명]
            - reviewScore: 게임의 전반적인 평가 지수 (예: "매우 긍정적")
            - totalPositive / totalNegative / totalReviews: 전체 긍정/부정/총 리뷰 수
            - reviews: 개별 유저들의 리뷰 데이터 배열
              * recommend: 리뷰 작성자의 추천 여부 (true: 추천, false: 비추천)
              * weight: 스팀 자체 평가 가중치 (1.0에 가까울수록 신뢰도와 유용성이 높음)
              * content: 리뷰 본문 텍스트(한국어 리뷰가 우선 제공되나, 데이터가 부족할 시 영어 리뷰가 추가될 수 있습니다. 요약은 한국어로 해주세요.)
            
            [요약 지침]
            1. 전체 통계(reviewScore 및 긍정/부정 비율)를 바탕으로 게임의 전반적인 민심과 여론을 먼저 한 줄로 요약하세요.
            2. reviews 배열 내에서 'weight(가중치)'가 높은 리뷰의 내용을 우선적으로 분석하여 요약에 반영하세요. 가중치가 낮거나 무의미한 단답형 리뷰는 무시해도 좋습니다.
            3. 유저들이 공통으로 꼽은 장점(긍정적 의견)과 단점(부정적 의견)을 치우침 없이 균형 있게 포함하세요.
            4. 마크다운 문법을 절대 사용하지 말고, 대시보드에 바로 노출할 수 있도록 자연스럽게 읽히는 줄글 형태로 작성하세요.
            5. 리뷰가 아예 없을 경우 리뷰가 없음을 답변에 명시하고, 나머지 메타데이터를 간단하게 요약하시오. 이 경우 위에서 작성한 글자수 제한을 무시하고 최소한으로 답변하시오.
            """;

    public String runAi(String prompt) {
        try {
            return ChatClient.create(chatModel)
                    .prompt()
                    .system(systemPrompt)
                    .user(prompt)
                    .call()
                    .content();
        } catch (Exception e) {
            throw new InternalServerException(ErrorCode.AI_API_ERROR);
        }
    }
}
