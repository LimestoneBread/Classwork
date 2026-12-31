package com.example.gym.vo;

import com.example.gym.entity.Course;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class CourseVO {

    private Long id;
    private String courseCode;
    private String name;
    private String type;
    private Integer duration;
    private BigDecimal price;

    public static CourseVO from(Course course) {
        CourseVO vo = new CourseVO();
        vo.setId(course.getId());
        vo.setCourseCode(course.getCourseCode());
        vo.setName(course.getName());
        vo.setType(course.getType());
        vo.setDuration(course.getDuration());
        vo.setPrice(course.getPrice());
        return vo;
    }
}
