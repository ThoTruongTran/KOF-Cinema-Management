package com.backend.features.movies;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.time.LocalDate;

@Data
public class MovieRequest {
    private String title;
    private String genre;
    private Integer duration;
    
    @JsonProperty("release_date")
    private LocalDate releaseDate;
    
    private String director;
    private String actors;
    
    @JsonProperty("age_rating")
    private String ageRating;
    
    private String language;
    private String description;
    
    @JsonProperty("is_hot")
    private Boolean isHot;
    
    @JsonProperty("poster_url")
    private String posterUrl;
    
    @JsonProperty("trailer_url")
    private String trailerUrl;
    
    private String status;
}