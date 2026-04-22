package com.backend.features.ticket;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tickets")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Ticket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "showtime_id")
    private Long showtimeId;

    @Column(name = "seat_name")
    private String seatName;

    private String status; 

    // 🔥 CỜ XÓA MỀM (Để biết vé này đã bị hủy hay chưa)
    @Column(name = "is_active", columnDefinition = "boolean default true")
    private Boolean isActive = true;

    @ManyToOne
    @JoinColumn(name = "booking_id")
    private Booking booking;
}