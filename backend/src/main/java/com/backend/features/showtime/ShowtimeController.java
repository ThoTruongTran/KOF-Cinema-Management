package com.backend.features.showtime;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movies") // Đặt chung route với Movie để tạo API phụ thuộc
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class ShowtimeController {

    private final ShowtimeService showtimeService;

    // API: GET http://localhost:8080/api/movies/1/showtimes
    @GetMapping("/{movieId}/showtimes")
    public ResponseEntity<List<ShowtimeResponseDTO>> getMovieShowtimes(@PathVariable Long movieId) {
        // Giao hết việc tính toán, đếm ghế cho Service xử lý
        return ResponseEntity.ok(showtimeService.getShowtimesByMovie(movieId));
    }

    // API: GET http://localhost:8080/api/movies/showtimes
    @GetMapping("/showtimes")
    public ResponseEntity<List<ShowtimeResponseDTO>> getAllShowtimes1() {
        return ResponseEntity.ok(showtimeService.getAllShowtimes());
    }
}