package com.backend.features.room;

import com.backend.features.cinema.Cinema;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "rooms")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    
    @Column(name = "room_type")
    private String roomType;
    
    @Column(name = "total_seats")
    private Integer totalSeats;

    // 🔥 CỜ XÓA MỀM (Bảo vệ dữ liệu vé khi phòng bị xóa)
    @Column(name = "is_deleted", columnDefinition = "boolean default false")
    private Boolean isDeleted = false;

    @ManyToOne
    @JoinColumn(name = "cinema_id")
    private Cinema cinema;
}