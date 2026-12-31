package com.example.gym.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class LoginDTO {

    @NotBlank(message = "账号不能为空")
    @Size(max = 50, message = "账号过长")
    private String username;

    @NotBlank(message = "密码不能为空")
    @Size(max = 100, message = "密码过长")
    private String password;
}
