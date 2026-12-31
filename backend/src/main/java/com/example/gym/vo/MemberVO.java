package com.example.gym.vo;

import com.example.gym.entity.Member;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
public class MemberVO {

    private Long id;
    private String name;
    private String phone;
    private String gender;
    private Integer age;
    private LocalDate joinDate;

    public static MemberVO from(Member member) {
        MemberVO vo = new MemberVO();
        vo.setId(member.getId());
        vo.setName(member.getName());
        vo.setPhone(member.getPhone());
        vo.setGender(member.getGender());
        vo.setAge(member.getAge());
        vo.setJoinDate(member.getJoinDate());
        return vo;
    }
}
