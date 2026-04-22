import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapPin, CalendarDays, Clock, Tag } from 'lucide-react';
import './ShowtimesStyle.css';

const ShowtimesPage = () => {
    const navigate = useNavigate();

    // State lưu dữ liệu lịch chiếu thật từ API
    const [cinemaShowtimes, setCinemaShowtimes] = useState({});
    
    const [selectedCity, setSelectedCity] = useState("");
    const [selectedCinema, setSelectedCinema] = useState("");
    const [selectedDate, setSelectedDate] = useState("");

    // Gọi API lấy TOÀN BỘ lịch chiếu
    useEffect(() => {
        axios.get('http://localhost:8080/api/movies/showtimes')
            .then(response => {
                const flatData = response.data;
                
                // Thuật toán nhào nặn Data: Gom nhóm theo Thành Phố -> Rạp -> Ngày -> Phim
                const grouped = flatData.reduce((acc, curr) => {
                    if (!acc[curr.city]) acc[curr.city] = {};
                    if (!acc[curr.city][curr.cinemaName]) acc[curr.city][curr.cinemaName] = {};
                    if (!acc[curr.city][curr.cinemaName][curr.showDate]) acc[curr.city][curr.cinemaName][curr.showDate] = {}; 
                    
                    // Gom các suất chiếu vào chung 1 bộ phim
                    if (!acc[curr.city][curr.cinemaName][curr.showDate][curr.movieId]) {
                        acc[curr.city][curr.cinemaName][curr.showDate][curr.movieId] = {
                            movie_id: curr.movieId,
                            title: curr.movieTitle,
                            poster_url: curr.posterUrl,
                            genre: curr.genre,
                            duration: curr.duration,
                            age_rating: curr.ageRating,
                            times: []
                        };
                    }

                    // Đẩy giờ chiếu vào bộ phim tương ứng
                    acc[curr.city][curr.cinemaName][curr.showDate][curr.movieId].times.push({
                        time: curr.showTime,
                        available: curr.availableSeats
                    });

                    return acc;
                }, {});

                // Sắp xếp lại giờ chiếu từ sớm đến muộn và chuyển Object Phim thành Array
                for (let city in grouped) {
                    for (let cinema in grouped[city]) {
                        for (let date in grouped[city][cinema]) {
                            const moviesObj = grouped[city][cinema][date];
                            const moviesArr = Object.values(moviesObj);
                            
                            moviesArr.forEach(movie => {
                                movie.times.sort((a, b) => a.time.localeCompare(b.time));
                            });
                            
                            grouped[city][cinema][date] = moviesArr;
                        }
                    }
                }

                setCinemaShowtimes(grouped);

                // Tự động nhảy vào Thành phố đầu tiên có dữ liệu
                const cities = Object.keys(grouped);
                if (cities.length > 0) setSelectedCity(cities[0]);
            })
            .catch(error => console.error("Lỗi lấy lịch chiếu tổng:", error));
    }, []);

    // Logic tự động nhảy Rạp khi đổi Thành phố
    useEffect(() => {
        const cinemasInCity = Object.keys(cinemaShowtimes[selectedCity] || {});
        setSelectedCinema(cinemasInCity.length > 0 ? cinemasInCity[0] : "");
    }, [selectedCity, cinemaShowtimes]);

    // Logic tự động nhảy Ngày khi đổi Rạp
    useEffect(() => {
        if (selectedCity && selectedCinema && cinemaShowtimes[selectedCity][selectedCinema]) {
            const datesInCinema = Object.keys(cinemaShowtimes[selectedCity][selectedCinema]);
            setSelectedDate(datesInCinema.length > 0 ? datesInCinema[0] : "");
        }
    }, [selectedCinema, selectedCity, cinemaShowtimes]);

    // Tính toán dữ liệu hiển thị Dropdown
    const availableCities = Object.keys(cinemaShowtimes);
    const availableCinemas = cinemaShowtimes[selectedCity] ? Object.keys(cinemaShowtimes[selectedCity]) : [];
    const availableDates = (cinemaShowtimes[selectedCity] && cinemaShowtimes[selectedCity][selectedCinema]) 
                            ? Object.keys(cinemaShowtimes[selectedCity][selectedCinema]) : [];
    
    // Mảng phim đang chiếu ở Rạp và Ngày đã chọn
    const moviesShowing = (cinemaShowtimes[selectedCity] && cinemaShowtimes[selectedCity][selectedCinema] && cinemaShowtimes[selectedCity][selectedCinema][selectedDate])
                            ? cinemaShowtimes[selectedCity][selectedCinema][selectedDate] : [];

    // Format ảnh
    const getPosterUrl = (posterUrl) => {
        if (!posterUrl) return 'https://via.placeholder.com/150x220?text=No+Image';
        try { return new URL(`../../assets/${posterUrl}`, import.meta.url).href; } 
        catch (e) { return 'https://via.placeholder.com/150x220?text=Error'; }
    };

    return (
        <div className="showtimes-page-container">
            <h1 className="page-main-title">LỊCH CHIẾU THEO RẠP</h1>

            {/* KHU VỰC BỘ LỌC */}
            <div className="cinema-filter-section">
                <div className="filter-box">
                    <MapPin size={20} color="#6A1B24"/>
                    <select className="filter-dropdown" value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)}>
                        {availableCities.map(city => <option key={city} value={city}>{city}</option>)}
                    </select>
                </div>
                
                <div className="filter-box">
                    <select className="filter-dropdown font-bold" value={selectedCinema} onChange={(e) => setSelectedCinema(e.target.value)}>
                        {availableCinemas.length > 0 ? availableCinemas.map(cinema => <option key={cinema} value={cinema}>{cinema}</option>) : <option value="">Không có rạp</option>}
                    </select>
                </div>

                <div className="filter-box">
                    <CalendarDays size={20} color="#6A1B24"/>
                    <select className="filter-dropdown" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}>
                        {availableDates.length > 0 ? availableDates.map(date => <option key={date} value={date}>{date}</option>) : <option value="">Chưa có lịch</option>}
                    </select>
                </div>
            </div>

            {/* DANH SÁCH PHIM */}
            <div className="movie-list-section">
                {moviesShowing.length > 0 ? (
                    moviesShowing.map((movie, index) => (
                        <div key={index} className="cinema-movie-card">
                            <div className="cmc-poster">
                                <img src={getPosterUrl(movie.poster_url)} alt={movie.title} />
                            </div>
                            
                            <div className="cmc-info-wrapper">
                                <h3 className="cmc-title" onClick={() => navigate(`/movies/${movie.movie_id}`)}>
                                    <span className={`detail-age-badge ${movie.age_rating}`}>{movie.age_rating || 'P'}</span>
                                    {movie.title}
                                </h3>
                                
                                <div className="cmc-meta">
                                    <span><Tag size={16}/> {movie.genre}</span>
                                    <span><Clock size={16}/> {movie.duration} phút</span>
                                </div>

                                <div className="cmc-showtimes">
                                    <h4 className="format-title">2D PHỤ ĐỀ</h4>
                                    <div className="time-grid">
                                        {movie.times.map((slot, slotIdx) => (
                                            <button 
                                                key={slotIdx} 
                                                className={`time-btn-wrapper ${slot.available === 0 ? 'sold-out' : ''}`}
                                                disabled={slot.available === 0}
                                                onClick={() => navigate('/seat-selection', { 
                                                    state: { movie: movie, cinema: selectedCinema, date: selectedDate, time: slot.time } 
                                                })}
                                            >
                                                <span className="time-text">{slot.time}</span>
                                                <span className="seat-text">
                                                    {slot.available === 0 ? 'Hết vé' : `${slot.available} ghế trống`}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="no-showtimes-msg">
                        <CalendarDays size={50} color="#ccc" style={{margin: '0 auto 15px auto', display: 'block'}}/>
                        <h2>Opps! Rạp này chưa có lịch chiếu vào ngày đã chọn.</h2>
                        <p>Vui lòng chọn ngày khác hoặc rạp khác để xem phim nhé!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ShowtimesPage;