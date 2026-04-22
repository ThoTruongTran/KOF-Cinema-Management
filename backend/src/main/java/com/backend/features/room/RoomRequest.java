package com.backend.features.room;

import lombok.Data;

@Data
public class RoomRequest {
    private String name;
    private String roomType;
    private Integer totalSeats;
}