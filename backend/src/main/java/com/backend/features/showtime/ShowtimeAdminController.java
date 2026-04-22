package com.backend.features.showtime;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/showtimes")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}, allowCredentials = "true")
public class ShowtimeAdminController {

    private final ShowtimeService showtimeService;

    // Lấy tất cả suất chiếu (Kèm full thông tin Phim, Rạp, Phòng để React hiển thị bảng)
    @GetMapping
    public ResponseEntity<?> getAllShowtimesForAdmin() {
        return ResponseEntity.ok(showtimeService.getAllShowtimesForAdmin());
    }

    // Thêm suất chiếu mới
    @PostMapping
    public ResponseEntity<?> createShowtime(@RequestBody ShowtimeRequest request) {
        try {
            showtimeService.createShowtime(request);
            return ResponseEntity.ok(Map.of("message", "Lên lịch chiếu thành công!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Lỗi Backend: " + e.getMessage()));
        }
    }

    // Sửa suất chiếu
    @PutMapping("/{id}")
    public ResponseEntity<?> updateShowtime(@PathVariable Long id, @RequestBody ShowtimeRequest request) {
        try {
            showtimeService.updateShowtime(id, request);
            return ResponseEntity.ok(Map.of("message", "Cập nhật suất chiếu thành công!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Lỗi Backend: " + e.getMessage()));
        }
    }

    // Xóa suất chiếu
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteShowtime(@PathVariable Long id) {
        try {
            showtimeService.deleteShowtime(id);
            return ResponseEntity.ok(Map.of("message", "Đã xóa suất chiếu!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Không thể xóa: " + e.getMessage()));
        }
    }
}