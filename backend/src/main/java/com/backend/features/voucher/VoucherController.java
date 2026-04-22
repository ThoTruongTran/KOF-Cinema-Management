package com.backend.features.voucher; // Nhớ đổi package

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/vouchers")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class VoucherController {

    private final VoucherRepository voucherRepository;

    @GetMapping
    public ResponseEntity<List<Voucher>> getAvailableVouchers() {
        try {
            // Lấy danh sách voucher hợp lệ tính đến ngày hôm nay
            List<Voucher> validVouchers = voucherRepository.findByIsActiveTrueAndExpiryDateGreaterThanEqual(LocalDate.now());
            return ResponseEntity.ok(validVouchers);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
}