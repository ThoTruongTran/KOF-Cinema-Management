package com.backend.features.room;

import com.backend.features.cinema.Cinema;
import com.backend.features.cinema.CinemaRepository;
import com.backend.features.seat.Seat;
import com.backend.features.seat.SeatRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final CinemaRepository cinemaRepository;
    private final SeatRepository seatRepository;

    public RoomService(RoomRepository roomRepository, CinemaRepository cinemaRepository, SeatRepository seatRepository) {
        this.roomRepository = roomRepository;
        this.cinemaRepository = cinemaRepository;
        this.seatRepository = seatRepository;
    }

    public List<Room> getAllRooms() {
        return roomRepository.findAllActiveRooms();
    }

    @Transactional
    public Room createRoom(Long cinemaId, RoomRequest request) {
        Cinema cinema = cinemaRepository.findById(cinemaId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy rạp!"));

        String roomName = request.getName().trim();
        if (roomRepository.existsActiveRoomByNameAndCinemaId(roomName, cinemaId)) {
            throw new RuntimeException("Tên phòng chiếu này đã tồn tại trong cụm rạp!");
        }

        Room room = new Room();
        room.setName(roomName);
        room.setRoomType(request.getRoomType());
        room.setTotalSeats(request.getTotalSeats() != null ? request.getTotalSeats() : 121);
        room.setCinema(cinema);
        room.setIsDeleted(false);
        
        Room savedRoom = roomRepository.save(room);
        
        List<Seat> initialSeats = generateIdealSeatMap(savedRoom.getId(), savedRoom.getTotalSeats());
        seatRepository.saveAll(initialSeats);
        
        return savedRoom;
    }

    @Transactional
    public Room updateRoom(Long roomId, Long cinemaId, RoomRequest request) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phòng!"));
        Cinema cinema = cinemaRepository.findById(cinemaId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy rạp!"));

        String roomName = request.getName().trim();
        if (roomRepository.existsActiveRoomByNameAndCinemaIdAndIdNot(roomName, cinemaId, roomId)) {
            throw new RuntimeException("Tên phòng chiếu này đã tồn tại trong cụm rạp!");
        }

        Integer newSeats = (request.getTotalSeats() != null && request.getTotalSeats() > 0) 
                           ? request.getTotalSeats() : room.getTotalSeats();

        room.setName(roomName);
        room.setRoomType(request.getRoomType());
        room.setCinema(cinema);
        room.setTotalSeats(newSeats);
        Room savedRoom = roomRepository.save(room);

        patchMissingSeats(roomId, newSeats);

        return savedRoom;
    }

    @Transactional
    public void deleteRoom(Long roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Phòng không tồn tại"));
        room.setIsDeleted(true);
        roomRepository.save(room);
    }

    private void patchMissingSeats(Long roomId, int expectedTotalSeats) {
        List<Seat> currentSeatsInDb = seatRepository.findByRoomId(roomId);
        Set<String> currentSeatNames = currentSeatsInDb.stream()
                .map(Seat::getSeatName)
                .collect(Collectors.toSet());

        List<Seat> idealSeats = generateIdealSeatMap(roomId, expectedTotalSeats);
        Set<String> idealSeatNames = idealSeats.stream()
                .map(Seat::getSeatName)
                .collect(Collectors.toSet());

        List<Seat> seatsToInsert = idealSeats.stream()
                .filter(seat -> !currentSeatNames.contains(seat.getSeatName()))
                .collect(Collectors.toList());

        List<Seat> seatsToDelete = currentSeatsInDb.stream()
                .filter(seat -> !idealSeatNames.contains(seat.getSeatName()))
                .collect(Collectors.toList());

        if (!seatsToDelete.isEmpty()) {
            seatRepository.deleteAll(seatsToDelete);
        }
        if (!seatsToInsert.isEmpty()) {
            seatRepository.saveAll(seatsToInsert); 
        }
    }

    private List<Seat> generateIdealSeatMap(Long roomId, int totalSeats) {
        List<Seat> seats = new ArrayList<>();
        if (totalSeats == 121) {
            seats.addAll(generateRowBlock(roomId, 'A', 'E', 1, 12, "STANDARD", 50000));
            seats.addAll(generateRowBlock(roomId, 'F', 'H', 1, 12, "VIP", 80000));
            seats.addAll(generateRowBlock(roomId, 'I', 'J', 3, 12, "VIP", 80000));
            seats.addAll(generateCoupleRow(roomId, 'K'));
        } else if (totalSeats == 97) {
            seats.addAll(generateRowBlock(roomId, 'A', 'D', 1, 12, "STANDARD", 50000));
            seats.addAll(generateRowBlock(roomId, 'E', 'F', 1, 12, "VIP", 80000));
            seats.addAll(generateRowBlock(roomId, 'G', 'H', 3, 12, "VIP", 80000));
            seats.addAll(generateCoupleRow(roomId, 'I'));
        } else {
            seats.addAll(generateRowBlock(roomId, 'A', 'J', 1, 12, "STANDARD", 50000));
        }
        return seats;
    }

    private List<Seat> generateRowBlock(Long roomId, char start, char end, int sCol, int eCol, String type, int price) {
        List<Seat> list = new ArrayList<>();
        for (char r = start; r <= end; r++) {
            for (int c = sCol; c <= eCol; c++) {
                Seat seat = new Seat();
                seat.setRoomId(roomId);
                seat.setSeatName(r + String.valueOf(c));
                seat.setSeatType(type);
                seat.setPrice(price);
                list.add(seat);
            }
        }
        return list;
    }

    private List<Seat> generateCoupleRow(Long roomId, char row) {
        List<Seat> list = new ArrayList<>();
        String[] suffixes = {"3-4", "5-6", "7-8", "9-10", "11-12"};
        for (String s : suffixes) {
            Seat seat = new Seat();
            seat.setRoomId(roomId);
            seat.setSeatName(row + s);
            seat.setSeatType("COUPLE");
            seat.setPrice(120000);
            list.add(seat);
        }
        return list;
    }
}