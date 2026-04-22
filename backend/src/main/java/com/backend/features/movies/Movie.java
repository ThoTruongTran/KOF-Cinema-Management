package com.backend.features.movies;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "movies")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class Movie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("movie_id") // Khớp với movie_id trong code React của bro
    private Long id;

    private String title;
    private String genre;
    
    @JsonProperty("poster_url")
    private String posterUrl;
    
    @JsonProperty("trailer_url")
    private String trailerUrl;

    @Enumerated(EnumType.STRING)
    private MovieStatus status;

    // --- CÁC TRƯỜNG MỚI ĐỂ LÀM CHI TIẾT & ĐẶT VÉ ---
    private Integer duration; // Thời lượng (phút)

    @JsonProperty("release_date")
    @Column(name = "release_date")
    private LocalDate releaseDate;

    private String director; // Đạo diễn
    
    @Column(columnDefinition = "TEXT")
    private String actors;   // Diễn viên
    
    @JsonProperty("age_rating")
    private String ageRating; // P, T13, T16, T18
    
    private String language;  // Phụ đề / Lồng tiếng
    
    @Column(columnDefinition = "TEXT")
    private String description; // Nội dung phim

    @JsonProperty("is_hot")
    private Boolean isHot = false;

    @Column(name = "is_deleted", columnDefinition = "boolean default false")
    private Boolean isDeleted = false;
}
