package com.backend.features.showtime;

import com.backend.features.movies.Movie; // Trỏ tới file Movie hiện tại của bro
import com.backend.features.room.Room;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "showtimes")
@Data
public class Showtime {
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "show_date")
    private LocalDate showDate; // VD: 2026-04-05

    @Column(name = "show_time")
    private LocalTime showTime; // VD: 19:30:00

    // Suất này chiếu ở Phòng nào?
    @ManyToOne
    @JoinColumn(name = "room_id")
    private Room room;

    // Suất này chiếu Phim nào?
    @ManyToOne
    @JoinColumn(name = "movie_id")
    private Movie movie;
}