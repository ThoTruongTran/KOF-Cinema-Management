import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Clock, Tag, Globe, PlayCircle, MapPin, CalendarDays, User, Users } from 'lucide-react';
import './MovieDetailStyle.css';

const MovieDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showTrailer, setShowTrailer] = useState(false);

    const [showtimesData, setShowtimesData] = useState({});
    const [selectedCity, setSelectedCity] = useState("");
    const [selectedCinema, setSelectedCinema] = useState("");
    const [selectedDate, setSelectedDate] = useState("");

    useEffect(() => {
        axios.get(`http://localhost:8080/api/movies/${id}`)
            .then(response => {
                setMovie(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error("Lỗi lấy chi tiết phim:", error);
                setLoading(false);
            });

        axios.get(`http://localhost:8080/api/movies/${id}/showtimes`)
            .then(response => {
                const flatData = response.data;
                const grouped = flatData.reduce((acc, curr) => {
                    if (!acc[curr.city]) acc[curr.city] = {};
                    if (!acc[curr.city][curr.cinemaName]) acc[curr.city][curr.cinemaName] = {};
                    if (!acc[curr.city][curr.cinemaName][curr.showDate]) acc[curr.city][curr.cinemaName][curr.showDate] = [];
                    
                    acc[curr.city][curr.cinemaName][curr.showDate].push({ 
                        time: curr.showTime, 
                        available: curr.availableSeats,
                        id: curr.showtimeId // ĐÃ THÊM ID VÀO ĐÂY
                    });
                    
                    acc[curr.city][curr.cinemaName][curr.showDate].sort((a, b) => a.time.localeCompare(b.time));
                    return acc;
                }, {});

                setShowtimesData(grouped);
                const cities = Object.keys(grouped);
                if (cities.length > 0) setSelectedCity(cities[0]);
            })
            .catch(error => console.error("Lỗi lấy lịch chiếu:", error));
    }, [id]);

    useEffect(() => {
        const cinemasInCity = Object.keys(showtimesData[selectedCity] || {});
        setSelectedCinema(cinemasInCity.length > 0 ? cinemasInCity[0] : "");
    }, [selectedCity, showtimesData]);

    useEffect(() => {
        if (selectedCity && selectedCinema && showtimesData[selectedCity][selectedCinema]) {
            const datesInCinema = Object.keys(showtimesData[selectedCity][selectedCinema]);
            setSelectedDate(datesInCinema.length > 0 ? datesInCinema[0] : "");
        }
    }, [selectedCinema, selectedCity, showtimesData]);

    const availableCities = Object.keys(showtimesData);
    const availableCinemas = showtimesData[selectedCity] ? Object.keys(showtimesData[selectedCity]) : [];
    const availableDates = (showtimesData[selectedCity] && showtimesData[selectedCity][selectedCinema]) 
                            ? Object.keys(showtimesData[selectedCity][selectedCinema]) : [];
    const availableTimes = (showtimesData[selectedCity] && showtimesData[selectedCity][selectedCinema] && showtimesData[selectedCity][selectedCinema][selectedDate])
                            ? showtimesData[selectedCity][selectedCinema][selectedDate] : [];

    const getPosterUrl = (posterUrl) => {
        if (!posterUrl) return 'https://via.placeholder.com/300x450?text=No+Image';
        try { return new URL(`../../assets/${posterUrl}`, import.meta.url).href; } 
        catch (e) { return 'https://via.placeholder.com/300x450?text=Error'; }
    };

    const getEmbedUrl = (url) => {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}?autoplay=1` : null;
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Đang cập nhật';
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN');
    };

    if (loading) return <h2 style={{ textAlign: 'center', marginTop: '100px' }}>Đang tải thông tin phim...</h2>;
    if (!movie) return <h2 style={{ textAlign: 'center', marginTop: '100px' }}>Không tìm thấy phim này!</h2>;

    return (
        <div className="movie-detail-container">
            <button className="btn-back" onClick={() => navigate(-1)}>&laquo; Quay lại</button>
            <div className="detail-wrapper">
                <div className="detail-left">
                    <img src={getPosterUrl(movie.poster_url)} alt={movie.title} className="detail-poster" />
                </div>
                <div className="detail-right">
                    <h1 className="detail-title">{movie.title}</h1>
                    <div className="detail-meta-group">
                        <span className={`detail-age-badge ${movie.age_rating}`}>{movie.age_rating || 'P'}</span>
                        <span className="meta-item"><Clock size={18}/> {movie.duration} phút</span>
                        <span className="meta-item"><CalendarDays size={18}/> {formatDate(movie.release_date || movie.releaseDate)}</span>
                        <span className="meta-item"><Tag size={18}/> {movie.genre}</span>
                        <span className="meta-item"><Globe size={18}/> {movie.language}</span>
                    </div>
                    <div className="detail-crew">
                        <p><User size={18}/> <b>Đạo diễn:</b> {movie.director || "Đang cập nhật"}</p>
                        <p><Users size={18}/> <b>Diễn viên:</b> {movie.actors || "Đang cập nhật"}</p>
                    </div>
                    <div className="detail-description">
                        <h3>Nội dung phim:</h3>
                        <p>{movie.description || "Đang cập nhật nội dung..."}</p>
                    </div>
                    <div className="detail-action-buttons">
                        <button className="btn-watch-trailer-full" onClick={() => setShowTrailer(true)}>
                            <PlayCircle size={22} /> XEM TRAILER
                        </button>
                    </div>
                </div>
            </div>

            <div id="booking-section" className="booking-future-section">
                <h2><CalendarDays size={24}/> LỊCH CHIẾU PHIM</h2>
                <div className="booking-filters">
                    <div className="filter-group">
                        <MapPin size={18} color="#6A1B24"/>
                        <select className="filter-select" value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)}>
                            {availableCities.map(city => <option key={city} value={city}>{city}</option>)}
                        </select>
                    </div>
                    <div className="filter-group">
                        <select className="filter-select" value={selectedCinema} onChange={(e) => setSelectedCinema(e.target.value)}>
                            {availableCinemas.length > 0 ? availableCinemas.map(cinema => <option key={cinema} value={cinema}>{cinema}</option>) : <option value="">Không có rạp</option>}
                        </select>
                    </div>
                    <div className="filter-group">
                        <select className="filter-select" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}>
                            {availableDates.length > 0 ? availableDates.map(date => <option key={date} value={date}>{date}</option>) : <option value="">Chưa có lịch chiếu</option>}
                        </select>
                    </div>
                </div>

                <div className="showtime-container">
                    <h4 className="cinema-name">{selectedCinema || "Vui lòng chọn rạp"}</h4>
                    <div className="time-slots">
                        {availableTimes.length > 0 ? (
                            availableTimes.map((slot, index) => (
                                <button 
                                    key={index} 
                                    className={`time-btn-wrapper ${slot.available === 0 ? 'sold-out' : ''}`}
                                    disabled={slot.available === 0}
                                    onClick={() => navigate('/seat-selection', { 
                                        // ĐÃ TRUYỀN showtimeId VÀO ĐÂY
                                        state: { movie, cinema: selectedCinema, date: selectedDate, time: slot.time, showtimeId: slot.id } 
                                    })}
                                >
                                    <span className="time-text">{slot.time}</span>
                                    <span className="seat-text">
                                        {slot.available === 0 ? 'Hết vé' : `${slot.available} ghế trống`}
                                    </span>
                                </button>
                            ))
                        ) : (
                            <p style={{ color: '#666', fontStyle: 'italic' }}>Không có suất chiếu nào phù hợp.</p>
                        )}
                    </div>
                </div>
            </div>

            {showTrailer && (
                <div className="trailer-modal-overlay" onClick={() => setShowTrailer(false)}>
                    <div className="beta-modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>TRAILER - {movie.title?.toUpperCase()}</h2>
                            <button className="beta-close-btn" onClick={() => setShowTrailer(false)}>&times;</button>
                        </div>
                        <div className="video-wrapper">
                            <iframe src={getEmbedUrl(movie.trailer_url)} title="YouTube video player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MovieDetailPage;