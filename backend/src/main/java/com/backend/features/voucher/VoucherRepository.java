package com.backend.features.voucher; // Nhớ đổi package

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface VoucherRepository extends JpaRepository<Voucher, Long> {
    
    // Tìm các voucher đang Active và Hạn sử dụng >= ngày hôm nay
    List<Voucher> findByIsActiveTrueAndExpiryDateGreaterThanEqual(LocalDate today);
}