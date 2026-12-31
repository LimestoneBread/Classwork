package com.example.gym.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class MemberSaveDTO {

    @NotBlank(message = "姓名不能为空")
    @Size(max = 50, message = "姓名不能超过50个字符")
    private String name;

    @NotBlank(message = "手机号不能为空")
    @Pattern(regexp = "^\\d{6,20}$", message = "手机号需为6-20位数字")
    private String phone;

    @Size(max = 10, message = "性别不能超过10个字符")
    private String gender;

    @Pattern(regexp = "ACTIVE|FROZEN|CANCELLED", message = "会员状态仅支持 ACTIVE / FROZEN / CANCELLED")
    private String status;
}
