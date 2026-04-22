package com.backend.features.cinema;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CinemaRepository extends JpaRepository<Cinema, Long> {
    // Không cần viết thêm hàm gì cả, JpaRepository đã lo hết mấy lệnh SELECT cơ bản rồi!
}