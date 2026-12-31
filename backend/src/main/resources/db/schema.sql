-- 健身房会员管理系统建表脚本（手动执行，项目未开启自动建表）
CREATE DATABASE IF NOT EXISTS gym DEFAULT CHARACTER SET utf8mb4;
USE gym;

CREATE TABLE coach (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  phone VARCHAR(20) UNIQUE,
  specialty VARCHAR(100)
) ENGINE=InnoDB;

CREATE TABLE course (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  coach_id BIGINT NOT NULL,
  start_time DATETIME(6) NOT NULL,
  duration INT NOT NULL,
  capacity INT NOT NULL,
  CONSTRAINT fk_course_coach FOREIGN KEY (coach_id) REFERENCES coach(id)
) ENGINE=InnoDB;

CREATE TABLE member (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  gender VARCHAR(10),
  age INT,
  join_date DATE NOT NULL
) ENGINE=InnoDB;

CREATE TABLE member_course (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  member_id BIGINT NOT NULL,
  course_id BIGINT NOT NULL,
  enroll_time DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_member_course UNIQUE (member_id, course_id),
  CONSTRAINT fk_mc_member FOREIGN KEY (member_id) REFERENCES member(id),
  CONSTRAINT fk_mc_course FOREIGN KEY (course_id) REFERENCES course(id)
) ENGINE=InnoDB;
