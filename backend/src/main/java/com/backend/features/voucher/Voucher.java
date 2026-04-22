package com.backend.features.voucher; // Nhớ đổi package cho đúng dự án của bro

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "vouchers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Voucher {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;          // VD: "Giảm 50k vé xem phim"
    
    @Column(unique = true)
    private String code;           // VD: "KOF50K"
    
    private String type;           // VD: "FIXED" (Giảm tiền cục) hoặc "PERCENT" (Giảm phần trăm)
    
    private Integer discountValue; // VD: 50000 (Nếu là FIXED) hoặc 20 (Nếu là PERCENT)
    
    private Integer minOrderValue; // VD: 200000 (Đơn tối thiểu để được áp dụng)
    
    private LocalDate expiryDate;  // Hạn sử dụng
    
    private Boolean isActive;      // Trạng thái bật/tắt voucher
}