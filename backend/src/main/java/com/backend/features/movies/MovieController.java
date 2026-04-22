package com.backend.features.movies;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movies")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}) 
public class MovieController {

    private final MovieService movieService; // 🔥 Đổi sang dùng Service

    // API cho trang chủ: Chỉ lấy phim CHƯA XÓA
    @GetMapping
    public ResponseEntity<List<Movie>> getAllMovies() {
        // 🔥 FIX CHÍNH MẠNG: Gọi hàm getPublicMovies để lọc bỏ phim trong thùng rác
        List<Movie> movies = movieService.getPublicMovies();
        return ResponseEntity.ok(movies);
    }

    // API lấy chi tiết 1 bộ phim
    @GetMapping("/{id}")
    public ResponseEntity<Movie> getMovieById(@PathVariable Long id) {
        // Vẫn dùng Service để tìm kiếm cho đồng bộ
        return movieService.getMovieById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}