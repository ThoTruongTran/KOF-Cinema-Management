package com.backend.features.cinema;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cinemas")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}) // Mở cửa cho React
public class CinemaController {

    private final CinemaRepository cinemaRepository;

    // API: GET http://localhost:8080/api/cinemas
    // Nhiệm vụ: Trả về danh sách tất cả các cụm rạp để React đưa vào thẻ <select>
    @GetMapping
    public ResponseEntity<List<Cinema>> getAllCinemas() {
        List<Cinema> cinemas = cinemaRepository.findAll();
        return ResponseEntity.ok(cinemas);
    }
}