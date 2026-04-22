package com.backend.features.showtime;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ShowtimeRepository extends JpaRepository<Showtime, Long> {

    // 🔥 FIX 1: Lấy suất chiếu của 1 phim nhưng phải check xem phim đó còn "sống" không
    @Query("SELECT s FROM Showtime s WHERE s.movie.id = :movieId AND s.movie.isDeleted = false")
    List<Showtime> findByMovieIdAndMovieActive(@Param("movieId") Long movieId);

    // 🔥 FIX 2: Lấy tất cả suất chiếu công khai, lọc sạch phim trong thùng rác
    @Query("SELECT s FROM Showtime s WHERE s.movie.isDeleted = false")
    List<Showtime> findAllByMovieActive();

    // Giữ lại hàm này cho Admin (nếu admin cần xem lịch của cả phim đã xóa nháp)
    List<Showtime> findByMovieId(Long movieId);

    // Lấy tất cả suất chiếu của 1 PHÒNG trong 1 NGÀY cụ thể
    List<Showtime> findByRoomIdAndShowDate(Long roomId, LocalDate showDate);

    // Lấy tất cả suất chiếu của 1 PHÒNG trong 1 NGÀY cụ thể (ngoại trừ chính nó - dùng khi Update)
    List<Showtime> findByRoomIdAndShowDateAndIdNot(Long roomId, LocalDate showDate, Long id);
}