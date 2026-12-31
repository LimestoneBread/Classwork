package com.example.gym.vo;

import com.example.gym.entity.Member;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class MemberVO {

    private Long id;
    private String name;
    private String phone;
    private String gender;
    private String status;
    private LocalDateTime createdAt;

    public static MemberVO from(Member member) {
        MemberVO vo = new MemberVO();
        vo.setId(member.getId());
        vo.setName(member.getName());
        vo.setPhone(member.getPhone());
        vo.setGender(member.getGender());
        vo.setStatus(member.getStatus());
        vo.setCreatedAt(member.getCreatedAt());
        return vo;
    }
}
