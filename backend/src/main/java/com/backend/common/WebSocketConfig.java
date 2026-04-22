package com.backend.common;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker // Bật công tắc đài phát thanh
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Đây là cái lỗ cắm để React chui vào kết nối (Cổng /ws)
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*") // Cho phép gọi chéo domain
                .withSockJS(); // Chuẩn giao tiếp cực xịn để ko bị rớt mạng
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Tên của kênh phát sóng, bắt đầu bằng "/topic"
        // VD: React sẽ lắng nghe ở kênh: /topic/showtime/6
        registry.enableSimpleBroker("/topic");
        
        // Đường dẫn khi React muốn nói gì đó ngược lại cho Server
        registry.setApplicationDestinationPrefixes("/app");
    }
}
