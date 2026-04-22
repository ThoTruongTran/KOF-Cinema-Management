package com.backend.features.ticket; 

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import com.backend.features.showtime.ShowtimeRepository;
import com.backend.features.user.User;
import com.backend.features.user.UserRepository;
import com.backend.features.user.PointHistory;
import com.backend.features.user.PointHistoryRepository;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}, allowCredentials = "true")
public class TicketController {

    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final ShowtimeRepository showtimeRepository;
    private final UserRepository userRepository;
    private final PointHistoryRepository pointHistoryRepository;

    // 1. API CHỐT ĐƠN + TÍCH ĐIỂM
    @PostMapping("/book")
    @Transactional
    public ResponseEntity<?> bookTicket(@RequestBody BookingRequest request) {
        try {
            Booking b = new Booking();
            
            // Tìm User nếu có đăng nhập
            if (request.getUserId() != null) {
                User u = userRepository.findById(request.getUserId()).orElse(null);
                b.setUser(u); 
            }

            b.setCustomerName(request.getCustomerName());
            b.setCustomerEmail(request.getCustomerEmail());
            b.setCustomerPhone(request.getCustomerPhone());
            b.setPaymentMethod(request.getPaymentMethod());
            b.setTotalPrice(request.getTotalPrice());
            b.setCreatedAt(LocalDateTime.now());
            Booking savedBooking = bookingRepository.save(b);

            // Lưu từng vé và bắn Realtime
            if (request.getSeatNames() != null) {
                for (String seatName : request.getSeatNames()) {
                    Ticket t = new Ticket();
                    t.setShowtimeId(request.getShowtimeId()); // Giữ nguyên Long showtimeId (Tuyệt đối an toàn)
                    t.setSeatName(seatName);
                    t.setStatus("SOLD");
                    t.setBooking(savedBooking); 
                    ticketRepository.save(t);

                    // 🔥 FIX CHÍNH MẠNG: Gửi "SOLD" để React hiểu và tô màu ĐỎ
                    messagingTemplate.convertAndSend("/topic/showtime/" + request.getShowtimeId(), 
                        (Object) Map.of("seatName", seatName, "status", "SOLD")); // 👈 Thêm chữ (Object) vào đây nè
                }
            }

            // Tích điểm: 1000đ = 1 điểm
            if (request.getUserId() != null && request.getTotalPrice() != null) {
                int earned = request.getTotalPrice() / 1000;
                userRepository.findById(request.getUserId()).ifPresent(u -> {
                    int current = (u.getLoyaltyPoints() != null) ? u.getLoyaltyPoints() : 0;
                    u.setLoyaltyPoints(current + earned);
                    userRepository.save(u);

                    PointHistory ph = new PointHistory();
                    ph.setUserId(u.getId());
                    ph.setPoints(earned);
                    ph.setContent("Tích điểm mua vé xem phim");
                    ph.setCreatedAt(LocalDateTime.now());
                    pointHistoryRepository.save(ph);
                });
            }

            return ResponseEntity.ok(Map.of("message", "Thanh toán thành công!"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("message", e.getMessage()));
        }
    }

    // 2. API HÀNH TRÌNH ĐIỆN ẢNH (LỊCH SỬ MUA VÉ)
    @GetMapping("/history/{userId}")
    public ResponseEntity<?> getMyBookingHistory(@PathVariable Long userId) {
        try {
            List<Booking> myBookings = bookingRepository.findByUser_IdOrderByIdDesc(userId);
            List<Map<String, Object>> result = new ArrayList<>();

            for (Booking b : myBookings) {
                Map<String, Object> map = new HashMap<>();
                map.put("bookingId", b.getId());
                map.put("bookingDate", b.getCreatedAt());
                map.put("totalPrice", b.getTotalPrice());
                
                // 🔥 GỬI STATUS VỀ ĐỂ CLIENT HIỂN THỊ "THÀNH CÔNG" HAY "ĐÃ HỦY"
                map.put("status", b.getStatus()); 

                List<Ticket> tickets = ticketRepository.findByBookingId(b.getId());
                if (!tickets.isEmpty()) {
                    map.put("seats", tickets.stream().map(Ticket::getSeatName).collect(Collectors.toList()));
                    
                    showtimeRepository.findById(tickets.get(0).getShowtimeId()).ifPresent(st -> {
                        map.put("showDate", st.getShowDate());
                        map.put("showTime", st.getShowTime());
                        if (st.getMovie() != null) {
                            map.put("movieTitle", st.getMovie().getTitle());
                            map.put("moviePoster", st.getMovie().getPosterUrl());
                        }
                        if (st.getRoom() != null) {
                            map.put("roomName", st.getRoom().getName()); 
                            if (st.getRoom().getCinema() != null) {
                                map.put("cinemaName", st.getRoom().getCinema().getName()); 
                            }
                        }
                    });
                }
                result.add(map);
            }
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("message", e.getMessage()));
        }
    }

    // 3. API ĐIỂM TỔNG QUAN
    @GetMapping("/points/{userId}")
    public ResponseEntity<?> getPointOverview(@PathVariable Long userId) {
        try {
            User u = userRepository.findById(userId).orElse(null);
            if (u == null) return ResponseEntity.badRequest().body("User not found");

            List<PointHistory> histories = pointHistoryRepository.findByUserIdOrderByCreatedAtDesc(userId);
            
            int totalEarned = 0;
            int totalUsed = 0;
            
            List<Map<String, Object>> historyList = new ArrayList<>();
            for (PointHistory h : histories) {
                if (h.getPoints() != null) {
                    if (h.getPoints() > 0) totalEarned += h.getPoints();
                    else totalUsed += Math.abs(h.getPoints());

                    Map<String, Object> m = new HashMap<>();
                    m.put("time", h.getCreatedAt());
                    m.put("points", (h.getPoints() > 0 ? "+ " : "- ") + Math.abs(h.getPoints()));
                    m.put("content", h.getContent());
                    m.put("isPositive", h.getPoints() > 0);
                    historyList.add(m);
                }
            }

            return ResponseEntity.ok(Map.of(
                "currentPoints", u.getLoyaltyPoints() != null ? u.getLoyaltyPoints() : 0,
                "earnedPoints", totalEarned,
                "usedPoints", totalUsed,
                "history", historyList
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("message", e.getMessage()));
        }
    }
}