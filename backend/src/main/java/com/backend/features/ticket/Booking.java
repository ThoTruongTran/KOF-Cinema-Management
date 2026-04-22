package com.backend.features.ticket; 

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import com.backend.features.user.User; 

@Entity
@Table(name = "bookings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String paymentMethod;
    private String voucherCode;
    private Integer totalPrice; 

    // 🔥 CỘT TRẠNG THÁI: "COMPLETED" hoặc "CANCELLED"
    @Column(name = "status", columnDefinition = "varchar(50) default 'COMPLETED'")
    private String status = "COMPLETED";

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user; 
    
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now(); 
    }
}