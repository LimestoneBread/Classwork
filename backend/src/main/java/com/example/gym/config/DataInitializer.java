package com.example.gym.config;

import com.example.gym.entity.Booking;
import com.example.gym.entity.Checkin;
import com.example.gym.entity.Coach;
import com.example.gym.entity.Course;
import com.example.gym.entity.Member;
import com.example.gym.entity.MemberCard;
import com.example.gym.entity.Payment;
import com.example.gym.entity.Plan;
import com.example.gym.entity.Schedule;
import com.example.gym.entity.SysUser;
import com.example.gym.repository.BookingRepository;
import com.example.gym.repository.CheckinRepository;
import com.example.gym.repository.CoachRepository;
import com.example.gym.repository.CourseRepository;
import com.example.gym.repository.MemberCardRepository;
import com.example.gym.repository.MemberRepository;
import com.example.gym.repository.PaymentRepository;
import com.example.gym.repository.PlanRepository;
import com.example.gym.repository.ScheduleRepository;
import com.example.gym.repository.SysUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 启动初始化：
 * 1. 始终确保演示账号存在（admin / staff，密码 123456，BCrypt 存储）；
 * 2. app.seed-demo-data=true 且套餐表为空时，写入一套演示业务数据，便于前后端联调与答辩演示。
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final SysUserRepository userRepository;
    private final PlanRepository planRepository;
    private final MemberRepository memberRepository;
    private final CoachRepository coachRepository;
    private final CourseRepository courseRepository;
    private final ScheduleRepository scheduleRepository;
    private final MemberCardRepository memberCardRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final CheckinRepository checkinRepository;

    @Value("${app.seed-demo-data:true}")
    private boolean seedDemoData;

    @Override
    @Transactional
    public void run(String... args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        ensureUser("admin", encoder.encode("123456"), "系统管理员", "ADMIN");
        ensureUser("staff", encoder.encode("123456"), "前台小周", "STAFF");

        if (!seedDemoData || planRepository.count() > 0) {
            return;
        }
        seedDemoData();
        log.info("已写入演示业务数据（app.seed-demo-data=true）");
    }

    private void ensureUser(String username, String encodedPassword, String nickname, String role) {
        if (userRepository.existsByUsername(username)) {
            return;
        }
        SysUser user = new SysUser();
        user.setUsername(username);
        user.setPassword(encodedPassword);
        user.setNickname(nickname);
        user.setRole(role);
        userRepository.save(user);
    }

    private void seedDemoData() {
        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();

        Plan month = savePlan("PLAN_MONTH", "月卡", "299.00", 30);
        Plan quarter = savePlan("PLAN_QUARTER", "季卡", "799.00", 90);
        Plan year = savePlan("PLAN_YEAR", "年卡", "2599.00", 365);
        savePlan("PLAN_10", "10 次卡", "199.00", 60);

        Coach li = saveCoach("李强", "13800001001", "力量训练", "200.00", "ACTIVE");
        Coach wang = saveCoach("王芳", "13800001002", "瑜伽 / 普拉提", "180.00", "ACTIVE");
        Coach zhang = saveCoach("张伟", "13800001003", "动感单车", "160.00", "ACTIVE");
        Coach chen = saveCoach("陈静", "13800001004", "游泳", "220.00", "INACTIVE");

        Course strength = saveCourse("CRS001", "力量入门", "STRENGTH", 60, "99.00");
        Course yoga = saveCourse("CRS002", "晨间瑜伽", "YOGA", 60, "79.00");
        Course spinning = saveCourse("CRS003", "动感单车", "SPINNING", 45, "69.00");
        Course pilates = saveCourse("CRS004", "核心塑形", "PILATES", 50, "89.00");
        Course swimming = saveCourse("CRS005", "自由泳进阶", "SWIMMING", 60, "129.00");

        Schedule s1 = saveSchedule(strength, li, today.plusDays(1).atTime(10, 0), 60, "力量区", 12);
        Schedule s2 = saveSchedule(yoga, wang, today.plusDays(1).atTime(8, 0), 60, "瑜伽室", 10);
        Schedule s3 = saveSchedule(spinning, zhang, today.plusDays(2).atTime(19, 0), 45, "单车房", 20);
        Schedule s4 = saveSchedule(pilates, wang, today.plusDays(2).atTime(10, 0), 50, "操房", 15);
        saveSchedule(swimming, chen, today.plusDays(3).atTime(15, 0), 60, "泳池", 8);

        Member zhangSan = saveMember("张三", "13900002001", "男", "ACTIVE");
        Member liSi = saveMember("李四", "13900002002", "男", "ACTIVE");
        Member wangWu = saveMember("王五", "13900002003", "女", "ACTIVE");
        Member zhaoLiu = saveMember("赵六", "13900002004", "女", "ACTIVE");
        saveMember("孙七", "13900002005", "男", "FROZEN");
        Member zhouBa = saveMember("周八", "13900002006", "女", "ACTIVE");

        MemberCard c1 = saveCard("C20261201001", zhangSan, quarter, "ACTIVE", 12, today.minusDays(20), today.plusDays(70));
        MemberCard c2 = saveCard("C20261201002", liSi, month, "ACTIVE", 0, today.minusDays(5), today.plusDays(25));
        MemberCard c3 = saveCard("C20261201003", wangWu, month, "ACTIVE", 7, today.minusDays(10), today.plusDays(20));
        MemberCard c4 = saveCard("C20261201004", zhaoLiu, year, "ACTIVE", 0, today.minusDays(40), today.plusDays(325));

        saveBooking(zhangSan, s1, now.minusHours(3), "BOOKED");
        saveBooking(liSi, s2, now.minusHours(5), "BOOKED");
        saveBooking(wangWu, s3, now.minusHours(8), "BOOKED");
        saveBooking(zhaoLiu, s1, now.minusDays(1), "CANCELLED");
        saveBooking(zhouBa, s4, now.minusHours(2), "BOOKED");

        savePayment(zhangSan, c1, "WECHAT", "799.00", now.minusDays(20));
        savePayment(liSi, c2, "ALIPAY", "299.00", now.minusDays(5));
        savePayment(wangWu, c3, "CASH", "299.00", now.minusDays(10));
        savePayment(zhaoLiu, c4, "WECHAT", "2599.00", now.minusDays(40));

        saveCheckin(liSi, c2, today.atTime(8, 30), today.atTime(9, 45));
        saveCheckin(wangWu, c3, today.atTime(9, 10), null);
        saveCheckin(zhangSan, c1, today.minusDays(1).atTime(18, 0), today.minusDays(1).atTime(19, 20));
    }

    private Plan savePlan(String code, String name, String price, int validDays) {
        Plan plan = new Plan();
        plan.setPlanCode(code);
        plan.setName(name);
        plan.setPrice(new BigDecimal(price));
        plan.setValidDays(validDays);
        plan.setStatus("ACTIVE");
        return planRepository.save(plan);
    }

    private Coach saveCoach(String name, String phone, String specialty, String hourlyFee, String status) {
        Coach coach = new Coach();
        coach.setName(name);
        coach.setPhone(phone);
        coach.setSpecialty(specialty);
        coach.setHourlyFee(new BigDecimal(hourlyFee));
        coach.setStatus(status);
        return coachRepository.save(coach);
    }

    private Course saveCourse(String code, String name, String type, int duration, String price) {
        Course course = new Course();
        course.setCourseCode(code);
        course.setName(name);
        course.setType(type);
        course.setDuration(duration);
        course.setPrice(new BigDecimal(price));
        return courseRepository.save(course);
    }

    private Schedule saveSchedule(Course course, Coach coach, LocalDateTime start, int durationMinutes, String venue, int capacity) {
        Schedule schedule = new Schedule();
        schedule.setCourse(course);
        schedule.setCoach(coach);
        schedule.setStartTime(start);
        schedule.setEndTime(start.plusMinutes(durationMinutes));
        schedule.setVenue(venue);
        schedule.setCapacity(capacity);
        return scheduleRepository.save(schedule);
    }

    private Member saveMember(String name, String phone, String gender, String status) {
        Member member = new Member();
        member.setName(name);
        member.setPhone(phone);
        member.setGender(gender);
        member.setStatus(status);
        return memberRepository.save(member);
    }

    private MemberCard saveCard(String cardNo, Member member, Plan plan, String status,
                                int remainingCount, LocalDate startDate, LocalDate expireDate) {
        MemberCard card = new MemberCard();
        card.setCardNo(cardNo);
        card.setMember(member);
        card.setPlan(plan);
        card.setStatus(status);
        card.setRemainingCount(remainingCount);
        card.setStartDate(startDate);
        card.setExpireDate(expireDate);
        return memberCardRepository.save(card);
    }

    private void saveBooking(Member member, Schedule schedule, LocalDateTime bookingTime, String status) {
        Booking booking = new Booking();
        booking.setMember(member);
        booking.setSchedule(schedule);
        booking.setBookingTime(bookingTime);
        booking.setStatus(status);
        bookingRepository.save(booking);
    }

    private void savePayment(Member member, MemberCard card, String payMethod, String amount, LocalDateTime payTime) {
        Payment payment = new Payment();
        payment.setMember(member);
        payment.setCard(card);
        payment.setPayMethod(payMethod);
        payment.setAmount(new BigDecimal(amount));
        payment.setPayTime(payTime);
        paymentRepository.save(payment);
    }

    private void saveCheckin(Member member, MemberCard card, LocalDateTime checkinTime, LocalDateTime checkoutTime) {
        Checkin checkin = new Checkin();
        checkin.setMember(member);
        checkin.setCard(card);
        checkin.setCheckinTime(checkinTime);
        checkin.setCheckoutTime(checkoutTime);
        checkinRepository.save(checkin);
    }
}
