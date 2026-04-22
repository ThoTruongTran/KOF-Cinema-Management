package com.backend.features.movies;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/movies")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}, allowCredentials = "true") 
public class MovieAdminController {

    private final MovieService movieService;

    // 1. API GET DANH SÁCH (Hỗ trợ isTrash=true hoặc false)
    @GetMapping
    public ResponseEntity<?> getAllMovies(@RequestParam(defaultValue = "false") boolean isTrash) {
        try {
            return ResponseEntity.ok(movieService.getMoviesForAdmin(isTrash));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Lỗi tải phim: " + e.getMessage()));
        }
    }

    // 2. API THÊM PHIM
    @PostMapping
    public ResponseEntity<?> createMovie(@RequestBody MovieRequest request) {
        try {
            movieService.createMovie(request);
            return ResponseEntity.ok(Map.of("message", "Thêm phim mới thành công!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Lỗi Backend: " + e.getMessage()));
        }
    }

    // 3. API SỬA PHIM
    @PutMapping("/{id}")
    public ResponseEntity<?> updateMovie(@PathVariable Long id, @RequestBody MovieRequest request) {
        try {
            movieService.updateMovie(id, request);
            return ResponseEntity.ok(Map.of("message", "Cập nhật phim thành công!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Lỗi Backend: " + e.getMessage()));
        }
    }

    // 4. API XÓA PHIM (Chuyển vào thùng rác)
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMovie(@PathVariable Long id) {
        try {
            movieService.softDeleteMovie(id);
            return ResponseEntity.ok(Map.of("message", "Đã chuyển phim vào thùng rác!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Lỗi khi xóa: " + e.getMessage()));
        }
    }

    // 5. API KHÔI PHỤC PHIM
    @PutMapping("/{id}/restore")
    public ResponseEntity<?> restoreMovie(@PathVariable Long id) {
        try {
            movieService.restoreMovie(id);
            return ResponseEntity.ok(Map.of("message", "Đã khôi phục phim thành công!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Lỗi khôi phục: " + e.getMessage()));
        }
    }
}