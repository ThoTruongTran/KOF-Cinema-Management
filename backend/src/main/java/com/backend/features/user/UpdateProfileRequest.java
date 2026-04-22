package com.backend.features.user;

import lombok.Data;
import java.time.LocalDate;

@Data
public class UpdateProfileRequest {
    private String fullName;
    private String phoneNumber;
    private String passportId;
    private LocalDate birthday;
    private String gender;
    private String address;
}