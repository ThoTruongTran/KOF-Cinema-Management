package com.backend.features.user;

import com.backend.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PutMapping("/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        
        // --- CHỖ SỬA LÀ ĐÂY ---
        // Ép kiểu cái thông tin đang đăng nhập về chuẩn class User của mình
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        // Lấy chính xác cái Email ra
        String currentUserEmail = currentUser.getEmail();
        // -----------------------
        
        // Ném email chuẩn xuống cho Service làm việc
        userService.changePassword(currentUserEmail, request);
        
        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .status(HttpStatus.OK.value())
                        .message("Đổi mật khẩu thành công!")
                        .build()
        );
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<User>> updateProfile(@RequestBody UpdateProfileRequest request) {
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        // Gọi hàm Update và lấy về user mới nhất
        User updatedUser = userService.updateProfile(currentUser.getEmail(), request);
        
        return ResponseEntity.ok(
                ApiResponse.<User>builder()
                        .status(HttpStatus.OK.value())
                        .message("Cập nhật thông tin thành công!")
                        .data(updatedUser) // Trả cục data mới về cho React cập nhật giao diện
                        .build()
        );
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<User>> getMyProfile() {
        // Lấy thông tin user đang đăng nhập
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        // Nhờ Service chui xuống DB lấy bản mới nhất
        User latestUser = userService.getMyProfile(currentUser.getEmail());
        
        return ResponseEntity.ok(
                ApiResponse.<User>builder()
                        .status(HttpStatus.OK.value())
                        .message("Lấy thông tin thành công!")
                        .data(latestUser)
                        .build()
        );
    }

    @PutMapping("/profile/avatar")
    public ResponseEntity<ApiResponse<User>> uploadAvatar(@RequestParam("file") MultipartFile file) {
        // Lấy thông tin user đang đăng nhập
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        // Gọi Service để lưu ảnh vật lý và lưu link vào Database
        User updatedUser = userService.uploadAvatar(currentUser.getEmail(), file);
        
        return ResponseEntity.ok(
                ApiResponse.<User>builder()
                        .status(HttpStatus.OK.value())
                        .message("Cập nhật ảnh đại diện thành công!")
                        .data(updatedUser) // Chỗ này phải trả về cục data User thì React mới sống được
                        .build()
        );
    }
}