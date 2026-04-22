package com.backend.features.auth;

import com.backend.common.JwtUtils;
import com.backend.common.exception.AppException;
// KHÔNG CẦN IMPORT CÁC FILE REQUEST/RESPONSE NỮA VÌ ĐÃ Ở CHUNG THƯ MỤC
import com.backend.features.user.Role;
import com.backend.features.user.User;
import com.backend.features.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    public void register(RegisterRequest request) {
        validateEmailNotExists(request.getEmail());
        User newUser = buildNewUser(request);
        userRepository.save(newUser);
    }

    public AuthResponse login(LoginRequest request) {
        User user = validateAndGetUser(request.getEmail(), request.getPassword());
        checkUserStatus(user);
        return buildAuthResponse(user);
    }

    private void validateEmailNotExists(String email) {
        if (userRepository.existsByEmail(email)) {
            throw new AppException(HttpStatus.CONFLICT, "Email này đã được sử dụng!");
        }
    }

    private User buildNewUser(RegisterRequest request) {
        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        
        user.setRole(Role.CLIENT);
        user.setIsActive(true);
        user.setLoyaltyPoints(0);
        return user;
    }

    private User validateAndGetUser(String email, String rawPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(HttpStatus.UNAUTHORIZED, "Email hoặc mật khẩu không chính xác!"));

        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new AppException(HttpStatus.UNAUTHORIZED, "Email hoặc mật khẩu không chính xác!");
        }
        return user;
    }

    private void checkUserStatus(User user) {
        if (!user.getIsActive()) {
            throw new AppException(HttpStatus.FORBIDDEN, "Tài khoản của bạn đã bị khóa!");
        }
    }

    private AuthResponse buildAuthResponse(User user) {
        return AuthResponse.builder()
                .accessToken(jwtUtils.generateAccessToken(user.getEmail()))
                .refreshToken(jwtUtils.generateRefreshToken(user.getEmail()))
                .email(user.getEmail())
                .fullName(user.getFullName())
                .build();
    }
}