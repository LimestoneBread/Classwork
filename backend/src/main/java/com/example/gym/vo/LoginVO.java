package com.example.gym.vo;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LoginVO {

    private String token;
    /** 有效期（秒） */
    private long expiresIn;
    private UserVO user;
}
