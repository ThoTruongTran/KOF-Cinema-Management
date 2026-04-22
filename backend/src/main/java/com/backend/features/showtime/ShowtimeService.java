package com.backend.features.showtime;

import com.backend.features.movies.Movie;
import com.backend.features.movies.MovieRepository;
import com.backend.features.room.Room;
import com.backend.features.room.RoomRepository;
import com.backend.features.ticket.TicketRepository;
import com.backend.features.seat.SeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor 
public class ShowtimeService {

    private final ShowtimeRepository showtimeRepository;
    private final SeatRepository seatRepository;
    private final TicketRepository ticketRepository;
    private final MovieRepository movieRepository;
    private final RoomRepository roomRepository;

    public List<Showtime> getAllShowtimesForAdmin() {
        return showtimeRepository.findAll();
    }

    @Transactional
    public Showtime createShowtime(ShowtimeRequest request) {
        Movie movie = movieRepository.findById(request.getMovieId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phim!"));
        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phòng chiếu!"));

        validateShowtimeOverlap(request.getRoomId(), request.getShowDate(), request.getShowTime(), movie.getDuration(), null);

        Showtime newShowtime = new Showtime();
        newShowtime.setMovie(movie);
        newShowtime.setRoom(room);
        newShowtime.setShowDate(request.getShowDate());
        newShowtime.setShowTime(request.getShowTime());

        return showtimeRepository.save(newShowtime);
    }

    @Transactional
    public Showtime updateShowtime(Long showtimeId, ShowtimeRequest request) {
        Showtime existingShowtime = showtimeRepository.findById(showtimeId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy suất chiếu!"));
        Movie movie = movieRepository.findById(request.getMovieId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phim!"));
        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phòng chiếu!"));

        validateShowtimeOverlap(request.getRoomId(), request.getShowDate(), request.getShowTime(), movie.getDuration(), showtimeId);

        existingShowtime.setMovie(movie);
        existingShowtime.setRoom(room);
        existingShowtime.setShowDate(request.getShowDate());
        existingShowtime.setShowTime(request.getShowTime());

        return showtimeRepository.save(existingShowtime);
    }

    @Transactional
    public void deleteShowtime(Long showtimeId) {
        showtimeRepository.deleteById(showtimeId);
    }

    private void validateShowtimeOverlap(Long roomId, LocalDate date, LocalTime startTime, Integer duration, Long currentShowtimeId) {
        List<Showtime> existingShowtimes;
        
        if (currentShowtimeId == null) {
            existingShowtimes = showtimeRepository.findByRoomIdAndShowDate(roomId, date);
        } else {
            existingShowtimes = showtimeRepository.findByRoomIdAndShowDateAndIdNot(roomId, date, currentShowtimeId);
        }

        int newTotalMinutes = (duration != null ? duration : 120) + 20;
        LocalTime endTime = startTime.plusMinutes(newTotalMinutes);

        for (Showtime existing : existingShowtimes) {
            LocalTime exStart = existing.getShowTime();
            Integer exDuration = existing.getMovie().getDuration();
            int exTotalMinutes = (exDuration != null ? exDuration : 120) + 20;
            LocalTime exEnd = exStart.plusMinutes(exTotalMinutes);

            if (startTime.isBefore(exEnd) && endTime.isAfter(exStart)) {
                throw new RuntimeException(String.format(
                    "Trùng lịch! Phòng này đang chiếu phim '%s' từ %s đến %s (đã tính dọn rạp).",
                    existing.getMovie().getTitle(), exStart.toString().substring(0,5), exEnd.toString().substring(0,5)
                ));
            }
        }
    }

    public List<ShowtimeResponseDTO> getShowtimesByMovie(Long movieId) {
        List<Showtime> showtimes = showtimeRepository.findByMovieIdAndMovieActive(movieId);
        return mapShowtimesToDTOs(showtimes);
    }

    public List<ShowtimeResponseDTO> getAllShowtimes() {
        List<Showtime> showtimes = showtimeRepository.findAllByMovieActive();
        return mapShowtimesToDTOs(showtimes);
    }

    private List<ShowtimeResponseDTO> mapShowtimesToDTOs(List<Showtime> showtimes) {
        List<ShowtimeResponseDTO> responseList = new ArrayList<>();

        if (showtimes == null || showtimes.isEmpty()) {
            return responseList;
        }

        for (Showtime st : showtimes) {
            ShowtimeResponseDTO dto = new ShowtimeResponseDTO();
            dto.setShowtimeId(st.getId());
            
            if (st.getShowDate() != null) dto.setShowDate(st.getShowDate().toString());
            if (st.getShowTime() != null) {
                String timeStr = st.getShowTime().toString();
                dto.setShowTime(timeStr.length() >= 5 ? timeStr.substring(0, 5) : timeStr);
            }

            if (st.getRoom() != null && st.getRoom().getCinema() != null) {
                dto.setCity(st.getRoom().getCinema().getCity());
                dto.setCinemaName(st.getRoom().getCinema().getName());
            } else {
                dto.setCity("Chưa rõ");
                dto.setCinemaName("Chưa xếp rạp");
            }

            if (st.getMovie() != null) {
                dto.setMovieId(st.getMovie().getId());
                dto.setMovieTitle(st.getMovie().getTitle());
                dto.setPosterUrl(st.getMovie().getPosterUrl());
                dto.setGenre(st.getMovie().getGenre());
                dto.setDuration(st.getMovie().getDuration());
                dto.setAgeRating(st.getMovie().getAgeRating());
            }

            Integer totalSeats = 0;
            if (st.getRoom() != null && st.getRoom().getId() != null) {
                totalSeats = seatRepository.countByRoomId(st.getRoom().getId());
                if (totalSeats == null) totalSeats = 0;
            }

            // 🔥 SỬA CHUẨN XÁC: Đếm vé có chữ SOLD thì mới trừ ghế
            Integer soldTickets = ticketRepository.countByShowtimeIdAndStatus(st.getId(), "SOLD");
            if (soldTickets == null) soldTickets = 0;

            int available = totalSeats - soldTickets;
            dto.setAvailableSeats(Math.max(available, 0)); 
            responseList.add(dto);
        }
        return responseList;
    }
}