package com.backend.features.showtime;

import lombok.Data;

@Data
public class ShowtimeResponseDTO {
    private Long showtimeId;
    private String city;          // VD: "Hà Nội"
    private String cinemaName;    // VD: "KOF Cinema Cầu Giấy"
    private String showDate;      // VD: "05/04/2026"
    private String showTime;      // VD: "09:30"
    private Integer availableSeats; // Số ghế còn trống

    // THÊM THÔNG TIN PHIM VÀO ĐÂY:
    private Long movieId;
    private String movieTitle;
    private String posterUrl;
    private String genre;
    private Integer duration;
    private String ageRating;
}