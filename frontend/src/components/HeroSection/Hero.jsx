import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import { useNavigate } from 'react-router-dom'; // BƯỚC 1: Import useNavigate

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import './HeroStyle.css';
import axios from 'axios';
import banner1 from '../../assets/Quy_Nhap_Trang.png';
import banner5 from '../../assets/Tai_banner.jpg';
import banner4 from '../../assets/D1NXM.jpg';
import banner3 from '../../assets/MarioThienHa_banner.png';
import banner2 from '../../assets/SongHyLamNguy_banner.jpg';

function Hero() {
  const navigate = useNavigate(); // BƯỚC 2: Khởi tạo navigate

  // BƯỚC 3: Khai báo thêm movieId cho từng banner
  // LƯU Ý KỸ: Bro phải thay các số 1, 2, 3, 4, 5 ở dưới 
  // cho ĐÚNG VỚI ID CỦA PHIM TRONG DATABASE MySQL của bro nhé!
  const banners = [
    { id: 1, img: banner1, movieId: 2 }, 
    { id: 2, img: banner2, movieId: 3 },
    { id: 3, img: banner3, movieId: 7 },
    { id: 4, img: banner4, movieId: 5 },
    { id: 5, img: banner5, movieId: 6 },
  ];

  return (
    <div className="hero-carousel">
      <Swiper
        spaceBetween={0}
        centeredSlides={true}
        autoplay={{
          delay: 3000,
          disableOnInteraction: false,
        }}
        pagination={{ clickable: true }}
        navigation={true}
        modules={[Autoplay, Pagination, Navigation]}
        className="mySwiper"
      >
        {banners.map((banner) => (
          <SwiperSlide key={banner.id}>
            {/* BƯỚC 4: Bắt sự kiện onClick và chuyển hướng */}
            <img 
              src={banner.img} 
              alt={`Banner ${banner.id}`} 
              className="banner-clickable"
              onClick={() => navigate(`/movies/${banner.movieId}`)}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export default Hero;