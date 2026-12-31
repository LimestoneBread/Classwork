package com.example.gym.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class BookingUpdateDTO {

    @NotBlank(message = "预约状态不能为空")
    @Pattern(regexp = "BOOKED|ATTENDED|CANCELLED|NO_SHOW", message = "预约状态仅支持 BOOKED / ATTENDED / CANCELLED / NO_SHOW")
    private String status;
}
