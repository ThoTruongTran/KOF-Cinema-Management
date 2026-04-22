package com.backend.features.user;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PointHistoryRepository extends JpaRepository<PointHistory, Long> {
    // Tìm lịch sử điểm của 1 người, xếp mới nhất lên đầu
    List<PointHistory> findByUserIdOrderByCreatedAtDesc(Long userId);
}