package com.backend.features.seat;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface SeatRepository extends JpaRepository<Seat, Long> {
    
    List<Seat> findByRoomId(Long roomId);
    Integer countByRoomId(Long roomId);

    // 🔥 VŨ KHÍ HỦY DIỆT: Xóa sạch ghế cũ để đẻ ghế mới (Bỏ qua mọi kiểm tra)
    @Modifying
    @Transactional
    @Query("DELETE FROM Seat s WHERE s.roomId = :roomId")
    void deleteAllByRoomId(@Param("roomId") Long roomId);
}