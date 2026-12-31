-- =====================================================================
-- 基于 Spring Boot 的健身房会员管理系统 · MySQL 数据库初始化脚本
-- 数据库：gym    适用版本：MySQL 8.0+
-- 说明：
--   1. 表结构严格对应 ER 图：套餐 / 会员 / 会员卡 / 教练 / 课程 / 排期
--      + 关系实体：支付 / 签到 / 预约，另附系统用户表 sys_user 支撑登录鉴权。
--   2. 本脚本包含 DROP TABLE IF EXISTS，会重建上述业务表，请勿在已有正式数据
--      的库上直接重复执行；演示 / 验收环境可直接执行本脚本后启动后端。
--   3. 首次启动后端时，DataInitializer 会自动创建演示账号（admin / staff），
--      并按配置 app.seed-demo-data 决定是否写入演示业务数据。
--   4. 本项目后端默认关闭 JPA 自动建表（ddl-auto: none），以本脚本为准。
-- =====================================================================

CREATE DATABASE IF NOT EXISTS gym
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE gym;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS checkin;
DROP TABLE IF EXISTS payment;
DROP TABLE IF EXISTS booking;
DROP TABLE IF EXISTS member_card;
DROP TABLE IF EXISTS schedule;
DROP TABLE IF EXISTS course;
DROP TABLE IF EXISTS coach;
DROP TABLE IF EXISTS member;
DROP TABLE IF EXISTS plan;
DROP TABLE IF EXISTS sys_user;

-- ---------------------------------------------------------------------
-- 系统用户表（前端登录 / JWT 鉴权使用，不属于 ER 业务实体）
-- ---------------------------------------------------------------------
CREATE TABLE sys_user (
  id          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  username    VARCHAR(50)  NOT NULL COMMENT '登录账号',
  password    VARCHAR(100) NOT NULL COMMENT '密码（BCrypt 加密）',
  nickname    VARCHAR(50)  NOT NULL COMMENT '显示名称',
  role        VARCHAR(20)  NOT NULL DEFAULT 'STAFF' COMMENT '角色：ADMIN 管理员 / STAFF 前台 / COACH 教练',
  created_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_sys_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统用户表';

-- ---------------------------------------------------------------------
-- 套餐（会员卡套餐定义）
-- ---------------------------------------------------------------------
CREATE TABLE plan (
  id          BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
  plan_code   VARCHAR(30)   NOT NULL COMMENT '套餐编码',
  name        VARCHAR(100)  NOT NULL COMMENT '套餐名称',
  price       DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '价格（元）',
  valid_days  INT           NOT NULL COMMENT '有效天数',
  status      VARCHAR(20)   NOT NULL DEFAULT 'ACTIVE' COMMENT '状态：ACTIVE 在售 / INACTIVE 停售',
  PRIMARY KEY (id),
  UNIQUE KEY uk_plan_code (plan_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='套餐表';

-- ---------------------------------------------------------------------
-- 会员（会员编号使用主键 id）
-- ---------------------------------------------------------------------
CREATE TABLE member (
  id          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '会员编号',
  name        VARCHAR(50)  NOT NULL COMMENT '姓名',
  phone       VARCHAR(20)  NOT NULL COMMENT '手机号',
  gender      VARCHAR(10)  DEFAULT NULL COMMENT '性别',
  status      VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE' COMMENT '状态：ACTIVE 正常 / FROZEN 冻结 / CANCELLED 注销',
  created_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT '入会时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_member_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员表';

-- ---------------------------------------------------------------------
-- 教练
-- ---------------------------------------------------------------------
CREATE TABLE coach (
  id          BIGINT        NOT NULL AUTO_INCREMENT COMMENT '教练号',
  name        VARCHAR(50)   NOT NULL COMMENT '姓名',
  phone       VARCHAR(20)   DEFAULT NULL COMMENT '手机号',
  specialty   VARCHAR(100)  DEFAULT NULL COMMENT '专长',
  hourly_fee  DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '课时费（元/课时）',
  status      VARCHAR(20)   NOT NULL DEFAULT 'ACTIVE' COMMENT '状态：ACTIVE 在职 / INACTIVE 离职',
  PRIMARY KEY (id),
  UNIQUE KEY uk_coach_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='教练表';

-- ---------------------------------------------------------------------
-- 课程（课程模板，不直接关联教练与时间，由排期表承载）
-- ---------------------------------------------------------------------
CREATE TABLE course (
  id           BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
  course_code  VARCHAR(30)   NOT NULL COMMENT '课程编码',
  name         VARCHAR(100)  NOT NULL COMMENT '课程名称',
  type         VARCHAR(50)   DEFAULT NULL COMMENT '课程类型',
  duration     INT           NOT NULL COMMENT '时长（分钟）',
  price        DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '价格（元）',
  PRIMARY KEY (id),
  UNIQUE KEY uk_course_code (course_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='课程表';

-- ---------------------------------------------------------------------
-- 排期（安排：课程 1:N 排期；授课：教练 1:N 排期）
-- ---------------------------------------------------------------------
CREATE TABLE schedule (
  id          BIGINT        NOT NULL AUTO_INCREMENT COMMENT '排期号',
  course_id   BIGINT        NOT NULL COMMENT '课程ID',
  coach_id    BIGINT        NOT NULL COMMENT '教练ID',
  start_time  DATETIME(6)   NOT NULL COMMENT '开始时间',
  end_time    DATETIME(6)   NOT NULL COMMENT '结束时间',
  venue       VARCHAR(100)  DEFAULT NULL COMMENT '场地',
  capacity    INT           NOT NULL COMMENT '容量',
  PRIMARY KEY (id),
  KEY idx_schedule_course (course_id),
  KEY idx_schedule_coach (coach_id),
  KEY idx_schedule_start (start_time),
  CONSTRAINT fk_schedule_course FOREIGN KEY (course_id) REFERENCES course (id),
  CONSTRAINT fk_schedule_coach  FOREIGN KEY (coach_id)  REFERENCES coach (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='排期表';

-- ---------------------------------------------------------------------
-- 会员卡（开通：套餐 1:N 会员卡；持有：会员 1:N 会员卡）
-- ---------------------------------------------------------------------
CREATE TABLE member_card (
  id               BIGINT      NOT NULL AUTO_INCREMENT COMMENT '主键',
  card_no          VARCHAR(30) NOT NULL COMMENT '卡号',
  member_id        BIGINT      NOT NULL COMMENT '持卡会员ID',
  plan_id          BIGINT      NOT NULL COMMENT '套餐ID',
  status           VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT '卡状态：ACTIVE 有效 / EXPIRED 过期 / FROZEN 冻结 / EXHAUSTED 次卡用尽',
  remaining_count  INT         NOT NULL DEFAULT 0 COMMENT '剩余次数（次卡有效，期限卡可为 0）',
  start_date       DATE        NOT NULL COMMENT '生效日期',
  expire_date      DATE        NOT NULL COMMENT '到期日期',
  PRIMARY KEY (id),
  UNIQUE KEY uk_member_card_no (card_no),
  KEY idx_card_member (member_id),
  KEY idx_card_plan (plan_id),
  CONSTRAINT fk_card_member FOREIGN KEY (member_id) REFERENCES member (id),
  CONSTRAINT fk_card_plan   FOREIGN KEY (plan_id)   REFERENCES plan (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员卡表';

-- ---------------------------------------------------------------------
-- 预约（预约：会员 M:N 排期，带预约时间、预约状态）
-- ---------------------------------------------------------------------
CREATE TABLE booking (
  id            BIGINT      NOT NULL AUTO_INCREMENT COMMENT '主键',
  member_id     BIGINT      NOT NULL COMMENT '会员ID',
  schedule_id   BIGINT      NOT NULL COMMENT '排期ID',
  booking_time  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT '预约时间',
  status        VARCHAR(20) NOT NULL DEFAULT 'BOOKED' COMMENT '预约状态：BOOKED 已预约 / ATTENDED 已到课 / CANCELLED 已取消 / NO_SHOW 未到',
  PRIMARY KEY (id),
  UNIQUE KEY uk_booking_member_schedule (member_id, schedule_id),
  KEY idx_booking_schedule (schedule_id),
  CONSTRAINT fk_booking_member   FOREIGN KEY (member_id)   REFERENCES member (id),
  CONSTRAINT fk_booking_schedule FOREIGN KEY (schedule_id) REFERENCES schedule (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='课程预约表';

-- ---------------------------------------------------------------------
-- 支付（支付：会员—会员卡，支付方式 / 金额）
-- ---------------------------------------------------------------------
CREATE TABLE payment (
  id          BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
  member_id   BIGINT        NOT NULL COMMENT '会员ID',
  card_id     BIGINT        NOT NULL COMMENT '会员卡ID',
  pay_method  VARCHAR(20)   NOT NULL COMMENT '支付方式：CASH 现金 / WECHAT 微信 / ALIPAY 支付宝 / CARD 银行卡',
  amount      DECIMAL(10,2) NOT NULL COMMENT '支付金额（元）',
  pay_time    DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT '支付时间',
  PRIMARY KEY (id),
  KEY idx_payment_member (member_id),
  KEY idx_payment_card (card_id),
  CONSTRAINT fk_payment_member FOREIGN KEY (member_id) REFERENCES member (id),
  CONSTRAINT fk_payment_card   FOREIGN KEY (card_id)   REFERENCES member_card (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='支付记录表';

-- ---------------------------------------------------------------------
-- 签到（签到时间 / 签退时间）
-- ---------------------------------------------------------------------
CREATE TABLE checkin (
  id             BIGINT      NOT NULL AUTO_INCREMENT COMMENT '主键',
  member_id      BIGINT      NOT NULL COMMENT '会员ID',
  card_id        BIGINT      NOT NULL COMMENT '会员卡ID',
  checkin_time   DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT '签到时间',
  checkout_time  DATETIME(6) DEFAULT NULL COMMENT '签退时间（未签退为空）',
  PRIMARY KEY (id),
  KEY idx_checkin_member (member_id),
  KEY idx_checkin_card (card_id),
  KEY idx_checkin_time (checkin_time),
  CONSTRAINT fk_checkin_member FOREIGN KEY (member_id) REFERENCES member (id),
  CONSTRAINT fk_checkin_card   FOREIGN KEY (card_id)   REFERENCES member_card (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='签到记录表';

SET FOREIGN_KEY_CHECKS = 1;
