package com.backend.common;

import com.backend.features.user.User;
import com.backend.features.user.UserRepository;
import com.backend.features.user.Role;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

@Component
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtUtils jwtUtils;
    private final UserRepository userRepository;

    // 2. TỰ VIẾT CONSTRUCTOR BẰNG TAY (Thằng @RequiredArgsConstructor bản chất là sinh ra cục code này)
    public OAuth2SuccessHandler(JwtUtils jwtUtils, UserRepository userRepository) {
        this.jwtUtils = jwtUtils;
        this.userRepository = userRepository;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        
        // Lấy email từ Google/Facebook
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");

        // Kiểm tra xem User này đã có trong Database của rạp phim chưa
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            // Nếu chưa có (Người dùng mới toanh) -> Tạo tài khoản tự động
            User newUser = new User();
            newUser.setEmail(email);
            newUser.setFullName(name);
            
            // SỬA 1: Dùng Enum cho Role
            newUser.setRole(Role.CLIENT); 
            
            // SỬA 2: Bơm một cái password rác vào để MySQL không chửi (nullable = false)
            newUser.setPassword("google_oauth2_dummy_password"); 
            
            return userRepository.save(newUser);
        });

        // --- SỬA LẠI DÒNG NÀY ---
        // Gọi đúng tên hàm generateAccessToken và truyền email vào
        String jwtToken = jwtUtils.generateAccessToken(user.getEmail());
        
        // Đá về trang React kèm theo token
        String targetUrl = UriComponentsBuilder.fromUriString("http://localhost:5173/oauth2/redirect")
                .queryParam("token", jwtToken)
                .build().toUriString();

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}