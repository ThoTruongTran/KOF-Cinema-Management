package com.backend.features.ticket; // Đổi package

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class BookingRequest {
    private Long userId; // Có thể null nếu khách vãng lai
    private Long showtimeId;
    private List<String> seatNames;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String paymentMethod;
    private String voucherCode;
    private Integer totalPrice;
}