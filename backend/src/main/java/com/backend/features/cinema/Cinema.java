package com.backend.features.cinema;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "cinemas")
@Data
public class Cinema {
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;    // VD: "KOF Cinema Cầu Giấy"
    private String city;    // VD: "Hà Nội"
    private String address; // VD: "123 Cầu Giấy"
}