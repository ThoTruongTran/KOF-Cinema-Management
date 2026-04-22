package com.backend.features.movies;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MovieService {

    private final MovieRepository movieRepository;

    public List<Movie> getMoviesForAdmin(boolean isTrash) {
        if (isTrash) {
            return movieRepository.findByIsDeletedTrueOrderByIdDesc();
        }
        return movieRepository.findByIsDeletedFalseOrderByIdDesc();
    }

    // 1. Lấy phim cho khách xem (Chỉ phim chưa xóa)
    public List<Movie> getPublicMovies() {
        return movieRepository.findByIsDeletedFalseOrderByIdDesc();
    }

    // 2. Tìm chi tiết 1 phim
    public Optional<Movie> getMovieById(Long id) {
        return movieRepository.findById(id)
            // 🔥 CHỐT CHẶN: Chỉ trả về nếu phim tồn tại VÀ chưa bị xóa
            .filter(movie -> !movie.getIsDeleted()); 
    }

    @Transactional
    public Movie createMovie(MovieRequest request) {
        Movie m = new Movie();
        mapRequestToEntity(request, m);
        m.setIsDeleted(false);
        return movieRepository.save(m);
    }

    @Transactional
    public Movie updateMovie(Long id, MovieRequest request) {
        Movie m = movieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phim"));
        mapRequestToEntity(request, m);
        return movieRepository.save(m);
    }

    @Transactional
    public void softDeleteMovie(Long id) {
        Movie m = movieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phim"));
        m.setIsDeleted(true);
        movieRepository.save(m);
    }

    @Transactional
    public void restoreMovie(Long id) {
        Movie m = movieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phim"));
        m.setIsDeleted(false);
        movieRepository.save(m);
    }

    // 🔥 MAPPER: Khắc phục triệt để lỗi String -> Enum và isHot
    private void mapRequestToEntity(MovieRequest req, Movie m) {
        m.setTitle(req.getTitle());
        m.setGenre(req.getGenre());
        m.setPosterUrl(req.getPosterUrl());
        m.setTrailerUrl(req.getTrailerUrl());
        
        // Xử lý an toàn Enum Status
        if (req.getStatus() != null && !req.getStatus().isEmpty()) {
            try {
                m.setStatus(MovieStatus.valueOf(req.getStatus().toUpperCase()));
            } catch (IllegalArgumentException e) {
                throw new RuntimeException("Trạng thái phim không hợp lệ!");
            }
        }

        m.setDuration(req.getDuration());
        m.setReleaseDate(req.getReleaseDate());
        m.setDirector(req.getDirector());
        m.setActors(req.getActors());
        m.setAgeRating(req.getAgeRating());
        m.setLanguage(req.getLanguage());
        m.setDescription(req.getDescription());
        m.setIsHot(req.getIsHot() != null ? req.getIsHot() : false); // Tránh null
    }
}