package com.backend.features.room;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {

    // Lấy tất cả phòng chưa bị xóa
    @Query("SELECT r FROM Room r WHERE r.isDeleted = false")
    List<Room> findAllActiveRooms();

    // Validate trùng tên phòng khi TẠO MỚI (chỉ đếm phòng chưa xóa)
    @Query("SELECT COUNT(r) > 0 FROM Room r WHERE r.name = :name AND r.cinema.id = :cinemaId AND r.isDeleted = false")
    boolean existsActiveRoomByNameAndCinemaId(@Param("name") String name, @Param("cinemaId") Long cinemaId);

    // Validate trùng tên phòng khi UPDATE (bỏ qua chính nó và các phòng đã xóa)
    @Query("SELECT COUNT(r) > 0 FROM Room r WHERE r.name = :name AND r.cinema.id = :cinemaId AND r.id != :roomId AND r.isDeleted = false")
    boolean existsActiveRoomByNameAndCinemaIdAndIdNot(@Param("name") String name, @Param("cinemaId") Long cinemaId, @Param("roomId") Long roomId);
}