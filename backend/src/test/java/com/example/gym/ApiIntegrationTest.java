package com.example.gym;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 端到端接口集成测试：登录鉴权、全模块 CRUD、业务规则与 CORS。
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String token;

    @BeforeEach
    void loginAsAdmin() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("username", "admin", "password", "123456"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.user.role").value("ADMIN"))
                .andReturn();
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        token = root.path("data").path("token").asText();
    }

    @Test
    void healthIsPublicAndProtectedApiRequiresToken() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andExpect(jsonPath("$.data.status").value("UP"));

        mockMvc.perform(get("/api/members"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(401));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("username", "admin", "password", "wrong-password"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(401));
    }

    @Test
    void corsPreflightAllowsFrontendOrigin() throws Exception {
        mockMvc.perform(options("/api/members")
                        .header("Origin", "http://localhost:3000")
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "authorization,content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));
    }

    @Test
    void fullBusinessFlow() throws Exception {
        // 1. 会员
        JsonNode member = okData(post("/api/members"), Map.of(
                "name", "测试会员", "phone", "13911112222", "gender", "男", "status", "ACTIVE"));
        long memberId = member.path("id").asLong();

        mockMvc.perform(auth(post("/api/members")).content(json(Map.of(
                        "name", "重复手机号", "phone", "13911112222", "gender", "男"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));

        // 2. 套餐
        JsonNode plan = okData(post("/api/plans"), Map.of(
                "planCode", "TEST_PLAN", "name", "测试季卡", "price", 888.00, "validDays", 90, "status", "ACTIVE"));
        long planId = plan.path("id").asLong();

        // 3. 教练
        JsonNode coach = okData(post("/api/coaches"), Map.of(
                "name", "测试教练", "phone", "13811112222", "specialty", "体态纠正",
                "hourlyFee", 260.00, "status", "ACTIVE"));
        long coachId = coach.path("id").asLong();

        // 4. 课程
        JsonNode course = okData(post("/api/courses"), Map.of(
                "courseCode", "TEST_CRS", "name", "测试课程", "type", "STRENGTH",
                "duration", 60, "price", 120.00));
        long courseId = course.path("id").asLong();

        // 5. 排期
        LocalDateTime start = LocalDate.now().plusDays(1).atTime(10, 0);
        Map<String, Object> scheduleBody = new LinkedHashMap<>();
        scheduleBody.put("courseId", courseId);
        scheduleBody.put("coachId", coachId);
        scheduleBody.put("startTime", start.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        scheduleBody.put("endTime", start.plusHours(1).format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        scheduleBody.put("venue", "测试教室");
        scheduleBody.put("capacity", 2);
        JsonNode schedule = okData(post("/api/schedules"), scheduleBody);
        long scheduleId = schedule.path("id").asLong();

        // 排期时间校验
        Map<String, Object> badSchedule = new LinkedHashMap<>(scheduleBody);
        badSchedule.put("startTime", start.plusHours(2).format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        badSchedule.put("endTime", start.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        mockMvc.perform(auth(post("/api/schedules")).content(json(badSchedule)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));

        // 6. 开卡（自动计算到期日）
        JsonNode card = okData(post("/api/cards"), Map.of(
                "memberId", memberId, "planId", planId, "remainingCount", 5));
        long cardId = card.path("id").asLong();
        org.junit.jupiter.api.Assertions.assertTrue(card.path("cardNo").asText().startsWith("C"));
        org.junit.jupiter.api.Assertions.assertEquals(
                LocalDate.now().plusDays(90).toString(), card.path("expireDate").asText());

        // 7. 预约（容量 2，最多两人预约）
        JsonNode booking = okData(post("/api/bookings"), Map.of(
                "memberId", memberId, "scheduleId", scheduleId));
        long bookingId = booking.path("id").asLong();

        // 重复预约被拒绝
        mockMvc.perform(auth(post("/api/bookings")).content(json(Map.of(
                        "memberId", memberId, "scheduleId", scheduleId))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));

        // 8. 支付
        JsonNode payment = okData(post("/api/payments"), Map.of(
                "memberId", memberId, "cardId", cardId, "payMethod", "WECHAT", "amount", 888.00));
        long paymentId = payment.path("id").asLong();

        // 9. 签到与签退
        JsonNode checkin = okData(post("/api/checkins"), Map.of(
                "memberId", memberId, "cardId", cardId));
        long checkinId = checkin.path("id").asLong();
        mockMvc.perform(auth(put("/api/checkins/" + checkinId + "/checkout")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andExpect(jsonPath("$.data.checkoutTime").isNotEmpty());
        // 重复签退被拒绝
        mockMvc.perform(auth(put("/api/checkins/" + checkinId + "/checkout")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));

        // 10. 仪表盘统计
        mockMvc.perform(auth(get("/api/dashboard/stats")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andExpect(jsonPath("$.data.memberCount").isNumber())
                .andExpect(jsonPath("$.data.totalRevenue").isNumber());

        // 11. 引用保护：套餐/会员已有业务数据时禁止删除
        mockMvc.perform(auth(delete("/api/plans/" + planId)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));
        mockMvc.perform(auth(delete("/api/members/" + memberId)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));

        // 12. 分页查询与筛选
        mockMvc.perform(auth(get("/api/members").param("name", "测试").param("page", "1").param("size", "10")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.page").value(1))
                .andExpect(jsonPath("$.data.list[0].name").value("测试会员"));
        mockMvc.perform(auth(get("/api/schedules").param("courseId", String.valueOf(courseId))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.total").value(1))
                .andExpect(jsonPath("$.data.list[0].bookedCount").value(1));

        // 13. 清理：删除支付/签到/预约后，方可删除会员卡/排期
        okData(delete("/api/payments/" + paymentId), null);
        okData(delete("/api/checkins/" + checkinId), null);
        okData(delete("/api/bookings/" + bookingId), null);
        okData(delete("/api/cards/" + cardId), null);
        okData(delete("/api/schedules/" + scheduleId), null);
        okData(delete("/api/members/" + memberId), null);
        okData(delete("/api/plans/" + planId), null);
        okData(delete("/api/courses/" + courseId), null);
        okData(delete("/api/coaches/" + coachId), null);
    }

    private MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder builder) {
        return builder.header("Authorization", "Bearer " + token).contentType(MediaType.APPLICATION_JSON);
    }

    private JsonNode okData(MockHttpServletRequestBuilder builder, Object body) throws Exception {
        if (body != null) {
            builder.content(json(body));
        }
        MvcResult result = mockMvc.perform(auth(builder))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).path("data");
    }

    private String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }
}
