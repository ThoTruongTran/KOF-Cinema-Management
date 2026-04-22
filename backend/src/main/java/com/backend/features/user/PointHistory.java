package com.backend.features.user;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "point_history")
public class PointHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId;

    private Integer points; // Số điểm (Dương là cộng, Âm là trừ)
    
    private String content; // Nội dung (VD: Tích điểm mua vé)
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
}