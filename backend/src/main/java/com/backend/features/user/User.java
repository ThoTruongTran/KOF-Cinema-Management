package com.backend.features.user;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.time.LocalDate;

@Entity
@Table(name = "users")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class User {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; 

    @Column(nullable = false, unique = true)
    private String email; 

    @Column(nullable = false)
    private String password; 

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role; 

    @Column(nullable = false)
    private Boolean isActive = true; 

    @Column(name = "avatar_url")
    private String avatarUrl;

    private String fullName;
    private String phoneNumber;
    @Column(name = "loyalty_points")
    private Integer loyaltyPoints = 0;
    private String passportId;
    private LocalDate birthday;
    private String gender;
    private String address;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt; 

    @Column(name = "updated_at")
    private LocalDateTime updatedAt; 

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}