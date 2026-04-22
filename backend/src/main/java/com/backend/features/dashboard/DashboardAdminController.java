package com.backend.features.dashboard;

import com.backend.features.showtime.Showtime;
import com.backend.features.showtime.ShowtimeRepository;
import com.backend.features.ticket.*;
import com.backend.features.seat.SeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}, allowCredentials = "true")
public class DashboardAdminController {

    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;
    private final ShowtimeRepository showtimeRepository;
    private final SeatRepository seatRepository;

    @GetMapping("/summary")
    public ResponseEntity<?> getDashboardSummary() {
        try {
            List<Booking> allBookings = bookingRepository.findAll();
            List<Booking> completedBookings = allBookings.stream()
                    .filter(b -> "COMPLETED".equals(b.getStatus()))
                    .collect(Collectors.toList());

            // 1. Chỉ số tổng quan
            long totalRevenue = completedBookings.stream().mapToLong(b -> b.getTotalPrice() != null ? b.getTotalPrice() : 0).sum();
            long totalTicketsSold = ticketRepository.countByStatus("SOLD");
            
            long totalCustomers = completedBookings.stream()
                    .map(b -> b.getUser() != null ? "USER_" + b.getUser().getId() : "PHONE_" + b.getCustomerPhone())
                    .distinct()
                    .count();

            // 2. Tỷ lệ lấp đầy
            List<Showtime> allShowtimes = showtimeRepository.findAllByMovieActive();
            long totalCapacity = 0;
            for (Showtime st : allShowtimes) {
                if (st.getRoom() != null) {
                    Integer roomSeats = seatRepository.countByRoomId(st.getRoom().getId());
                    totalCapacity += (roomSeats != null ? roomSeats : 0);
                }
            }
            double occupancyRate = totalCapacity > 0 ? (double) totalTicketsSold / totalCapacity * 100 : 0;

            // 3. Khởi tạo mảng Dữ liệu
            Map<String, Long> movieRevenueMap = new HashMap<>();
            Map<String, Long> dailyRevenue = new LinkedHashMap<>();
            DateTimeFormatter dayFormatter = DateTimeFormatter.ofPattern("dd/MM");
            for (int i = 6; i >= 0; i--) dailyRevenue.put(LocalDate.now().minusDays(i).format(dayFormatter), 0L);

            Map<String, Long> monthlyRevenue = new LinkedHashMap<>();
            for (int i = 1; i <= 12; i++) monthlyRevenue.put("T" + i, 0L);

            // 4. Quét hóa đơn để cộng tiền
            for (Booking b : completedBookings) {
                // Cộng tiền cho phim
                List<Ticket> tickets = ticketRepository.findByBookingId(b.getId());
                if (!tickets.isEmpty()) {
                    showtimeRepository.findById(tickets.get(0).getShowtimeId()).ifPresent(st -> {
                        if (st.getMovie() != null) {
                            String title = st.getMovie().getTitle();
                            movieRevenueMap.put(title, movieRevenueMap.getOrDefault(title, 0L) + b.getTotalPrice());
                        }
                    });
                }

                if (b.getCreatedAt() != null) {
                    // Cộng tiền theo ngày (7 ngày qua)
                    String dayKey = b.getCreatedAt().format(dayFormatter);
                    if (dailyRevenue.containsKey(dayKey)) {
                        dailyRevenue.put(dayKey, dailyRevenue.get(dayKey) + b.getTotalPrice());
                    }
                    // Cộng tiền theo tháng (Năm hiện tại)
                    if (b.getCreatedAt().getYear() == LocalDate.now().getYear()) {
                        String monthKey = "T" + b.getCreatedAt().getMonthValue();
                        monthlyRevenue.put(monthKey, monthlyRevenue.get(monthKey) + b.getTotalPrice());
                    }
                }
            }

            // 5. Sắp xếp Top Phim
            List<Map<String, Object>> topMoviesData = new ArrayList<>();
            for (Map.Entry<String, Long> entry : movieRevenueMap.entrySet()) {
                topMoviesData.add(Map.of("name", entry.getKey(), "revenue", entry.getValue()));
            }
            topMoviesData.sort((a, b) -> Long.compare((Long) b.get("revenue"), (Long) a.get("revenue")));

            // Đóng gói JSON
            Map<String, Object> response = new HashMap<>();
            response.put("totalRevenue", totalRevenue);
            response.put("totalTickets", totalTicketsSold);
            response.put("totalCustomers", totalCustomers);
            response.put("totalMovies", topMoviesData.size());
            response.put("occupancyRate", Math.round(occupancyRate * 10) / 10.0);
            
            response.put("dailyData", convertMapToList(dailyRevenue, "time"));
            response.put("monthlyData", convertMapToList(monthlyRevenue, "time"));
            response.put("topMoviesData", topMoviesData);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("message", "Lỗi tải báo cáo: " + e.getMessage()));
        }
    }

    private List<Map<String, Object>> convertMapToList(Map<String, Long> map, String keyName) {
        List<Map<String, Object>> list = new ArrayList<>();
        for (Map.Entry<String, Long> entry : map.entrySet()) {
            Map<String, Object> item = new HashMap<>();
            item.put(keyName, entry.getKey());
            item.put("revenue", entry.getValue());
            list.add(item);
        }
        return list;
    }
}