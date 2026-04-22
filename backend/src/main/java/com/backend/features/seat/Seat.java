package com.backend.features.seat;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seats")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Seat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "room_id")
    private Long roomId; // ID của phòng chiếu (Rạp 1, Rạp 2...)

    @Column(name = "seat_name")
    private String seatName; // VD: "A1", "A2", "J10"

    @Column(name = "seat_type")
    private String seatType; // VD: "NORMAL", "VIP", "COUPLE"

    private Integer price; // Giá cơ bản của ghế này
}