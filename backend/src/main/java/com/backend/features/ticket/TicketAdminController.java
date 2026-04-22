package com.backend.features.ticket;

import com.backend.features.showtime.ShowtimeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate; // Đã chèn thêm
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/tickets")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}, allowCredentials = "true")
public class TicketAdminController {

    private final TicketRepository ticketRepository;
    private final ShowtimeRepository showtimeRepository;
    private final BookingRepository bookingRepository;
    private final SimpMessagingTemplate messagingTemplate; // Thêm biến Socket vào đây

    @GetMapping
    public ResponseEntity<?> getAllBookingsForAdmin() {
        try {
            List<Booking> bookings = bookingRepository.findAll();
            List<Map<String, Object>> result = new ArrayList<>();

            for (Booking b : bookings) {
                Map<String, Object> map = new HashMap<>();
                map.put("id", b.getId()); 
                map.put("totalPrice", b.getTotalPrice());
                map.put("bookingDate", b.getCreatedAt());
                map.put("status", b.getStatus()); // Gửi status về để Admin biết đã Hủy

                Map<String, String> userMap = new HashMap<>();
                if (b.getUser() != null) {
                    userMap.put("fullName", b.getUser().getFullName());
                    userMap.put("phone", b.getUser().getPhoneNumber()); 
                } else {
                    userMap.put("fullName", b.getCustomerName() != null ? b.getCustomerName() : "Khách vãng lai");
                    userMap.put("phone", b.getCustomerPhone() != null ? b.getCustomerPhone() : "N/A");
                }
                map.put("user", userMap);

                List<Ticket> tickets = ticketRepository.findByBookingId(b.getId());
                if (!tickets.isEmpty()) {
                    List<String> seats = tickets.stream().map(Ticket::getSeatName).collect(Collectors.toList());
                    map.put("seats", seats);

                    showtimeRepository.findById(tickets.get(0).getShowtimeId()).ifPresent(st -> {
                        Map<String, Object> showtimeMap = new HashMap<>();
                        showtimeMap.put("showDate", st.getShowDate());
                        showtimeMap.put("showTime", st.getShowTime() != null ? st.getShowTime().toString().substring(0, 5) : "");
                        
                        if (st.getMovie() != null) {
                            showtimeMap.put("movie", Map.of("title", st.getMovie().getTitle()));
                        }
                        
                        if (st.getRoom() != null) {
                            Map<String, Object> roomMap = new HashMap<>();
                            roomMap.put("name", st.getRoom().getName()); 
                            if (st.getRoom().getCinema() != null) {
                                roomMap.put("cinema", Map.of("name", st.getRoom().getCinema().getName()));
                            }
                            showtimeMap.put("room", roomMap);
                        }
                        map.put("showtime", showtimeMap);
                    });
                }
                result.add(map);
            }

            result.sort((a, b) -> Long.compare((Long) b.get("id"), (Long) a.get("id")));
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Lỗi: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> deleteBooking(@PathVariable Long id) {
        try {
            // 1. Cập nhật hóa đơn thành CANCELLED
            Booking booking = bookingRepository.findById(id).orElseThrow();
            booking.setStatus("CANCELLED");
            bookingRepository.save(booking);

            // 2. Đổi Ticket thành CANCELLED và BẮN SOCKET NHẢ GHẾ
            List<Ticket> tickets = ticketRepository.findByBookingId(id);
            for (Ticket t : tickets) {
                t.setStatus("CANCELLED");
                ticketRepository.save(t);
                
                // Màn hình SeatSelectionPage.jsx của đại ca sẽ hứng đúng cục data này và nhả ghế luôn!
                messagingTemplate.convertAndSend("/topic/showtime/" + t.getShowtimeId(), 
                    (Object) Map.of("seatName", t.getSeatName(), "status", "AVAILABLE"));
            }
            
            return ResponseEntity.ok(Map.of("message", "Đã hủy hóa đơn và nhả ghế!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Lỗi xóa: " + e.getMessage()));
        }
    }
}