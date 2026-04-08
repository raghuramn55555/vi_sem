package com.example.demo;

import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
public class UserController {

    @PostMapping("/user")
    public String createUser(@Valid @RequestBody User user) {
        return "User data is valid";
    }
}
