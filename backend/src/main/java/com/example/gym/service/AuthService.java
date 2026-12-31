package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.dto.LoginDTO;
import com.example.gym.entity.SysUser;
import com.example.gym.repository.SysUserRepository;
import com.example.gym.security.AuthContext;
import com.example.gym.security.JwtUtil;
import com.example.gym.vo.LoginVO;
import com.example.gym.vo.UserVO;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final SysUserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Transactional(readOnly = true)
    public LoginVO login(LoginDTO dto) {
        SysUser user = userRepository.findByUsername(dto.getUsername().trim())
                .orElseThrow(() -> new BizException(401, "账号或密码错误"));
        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new BizException(401, "账号或密码错误");
        }
        String token = jwtUtil.generateToken(user.getId(), user.getUsername(), user.getRole());
        return new LoginVO(token, jwtUtil.getExpireSeconds(), UserVO.from(user));
    }

    @Transactional(readOnly = true)
    public UserVO currentUser() {
        Long userId = AuthContext.userId();
        if (userId == null) {
            throw new BizException(401, "未登录");
        }
        SysUser user = userRepository.findById(userId)
                .orElseThrow(() -> new BizException(401, "用户不存在或已被删除"));
        return UserVO.from(user);
    }
}
