package com.backend.features.ticket;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    Optional<Ticket> findByShowtimeIdAndSeatName(Long showtimeId, String seatName);
    
    List<Ticket> findByShowtimeId(Long showtimeId); 
    List<Ticket> findByBookingId(Long bookingId);
    Integer countByShowtimeId(Long showtimeId);

    // 🔥 VŨ KHÍ MỚI: Chỉ lấy vé có trạng thái cụ thể (VD: "SOLD")
    List<Ticket> findByShowtimeIdAndStatus(Long showtimeId, String status);
    Integer countByShowtimeIdAndStatus(Long showtimeId, String status);

    Integer countByStatus(String status);
}