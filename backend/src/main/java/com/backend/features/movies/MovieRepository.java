package com.backend.features.movies;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MovieRepository extends JpaRepository<Movie, Long> {
    // 1. Lấy danh sách phim đang hoạt động (Chưa xóa)
    List<Movie> findByIsDeletedFalseOrderByIdDesc();
    
    // 2. Lấy danh sách phim trong thùng rác (Đã xóa)
    List<Movie> findByIsDeletedTrueOrderByIdDesc();
}