package com.allegro.steamreviewbackend.dto.user;

import com.allegro.steamreviewbackend.entity.User;

public record UserInfoRes(
        String userId,
        String name,
        String email
) {
    public static UserInfoRes fromEntity(User user) {
        return new UserInfoRes(
                user.getUserId(),
                user.getName(),
                user.getEmail()
        );
    }
}
