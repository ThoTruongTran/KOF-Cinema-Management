package com.backend.features.seat;

import com.backend.features.showtime.Showtime;
import com.backend.features.showtime.ShowtimeRepository;
import com.backend.features.ticket.Ticket;
import com.backend.features.ticket.TicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/seats")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}, allowCredentials = "true")
public class SeatController {

    private final SeatRepository seatRepository;
    private final TicketRepository ticketRepository;
    private final ShowtimeRepository showtimeRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @GetMapping("/showtime/{showtimeId}")
    public ResponseEntity<?> getSeatMap(@PathVariable Long showtimeId) {
        try {
            Showtime showtime = showtimeRepository.findById(showtimeId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy suất chiếu ID: " + showtimeId));
            
            Long roomId = showtime.getRoom().getId();
            List<Seat> allSeatsInRoom = seatRepository.findByRoomId(roomId);
            
            // 🔥 CHỈ LẤY NHỮNG VÉ "SOLD", BỎ QUA VÉ "CANCELLED"
            List<Ticket> soldTickets = ticketRepository.findByShowtimeIdAndStatus(showtimeId, "SOLD");
            
            List<String> soldSeatNames = soldTickets.stream()
                    .map(Ticket::getSeatName)
                    .collect(Collectors.toList());

            List<Map<String, Object>> responseList = new ArrayList<>();
            for (Seat seat : allSeatsInRoom) {
                Map<String, Object> seatInfo = new HashMap<>();
                seatInfo.put("seatName", seat.getSeatName());
                seatInfo.put("type", seat.getSeatType());
                seatInfo.put("price", seat.getPrice());
                
                if (soldSeatNames.contains(seat.getSeatName())) {
                    seatInfo.put("status", "SOLD");
                } else {
                    seatInfo.put("status", "AVAILABLE");
                }
                responseList.add(seatInfo);
            }
            return ResponseEntity.ok(responseList);
            
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("message", "Lỗi tải sơ đồ: " + e.getMessage()));
        }
    }

    @PostMapping("/update-status/{showtimeId}")
    public ResponseEntity<?> holdSeatRealtime(@PathVariable Long showtimeId, @RequestBody Map<String, String> payload) {
        String destination = "/topic/showtime/" + showtimeId;
        messagingTemplate.convertAndSend(destination, payload);
        return ResponseEntity.ok(Map.of("message", "Đã phát sóng thành công!"));
    }
}