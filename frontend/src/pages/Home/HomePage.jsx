import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Flame, Ticket, Play, MapPin, CalendarDays, Settings } from 'lucide-react'; // Đã thêm icon Settings
import './HomePageStyle.css';
import Hero from '../../components/HeroSection/Hero'; 
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
    const [movies, setMovies] = useState([]);
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState(1);
    
    // State quản lý Modal
    const [selectedMovie, setSelectedMovie] = useState(null); 
    const [bookingMovie, setBookingMovie] = useState(null);   

    // State lưu dữ liệu lịch chiếu thật từ API
    const [showtimesData, setShowtimesData] = useState({});
    const [selectedCity, setSelectedCity] = useState("");
    const [selectedCinema, setSelectedCinema] = useState("");
    const [selectedDate, setSelectedDate] = useState("");

    // 🔥 STATE MỚI: QUẢN LÝ PHÂN QUYỀN ADMIN
    const [isAdmin, setIsAdmin] = useState(false);

    // KIỂM TRA ROLE TỪ TOKEN NGAY KHI LOAD TRANG
    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            try {
                // Giải mã payload của JWT (chống lỗi tiếng Việt/Unicode bằng decodeURIComponent)
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                }).join(''));
                
                const payload = JSON.parse(jsonPayload);
                
                // Hack cực mạnh: Chuyển toàn bộ payload thành chuỗi, nếu có chứa chữ ADMIN thì auto nhận diện
                if (JSON.stringify(payload).toUpperCase().includes('ADMIN')) {
                    setIsAdmin(true);
                }
            } catch (error) {
                console.error("Lỗi giải mã token:", error);
            }
        }
    }, []);

    const isReadyForAdvanceBooking = (releaseDateString) => {
        if (!releaseDateString) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const premiereDate = new Date(releaseDateString);
        premiereDate.setHours(0, 0, 0, 0);
        const diffTime = premiereDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 3;
    };

    useEffect(() => {
        if (bookingMovie) {
            axios.get(`http://localhost:8080/api/movies/${bookingMovie.movie_id}/showtimes`)
                .then(response => {
                    const flatData = response.data;
                    const grouped = flatData.reduce((acc, curr) => {
                        if (!acc[curr.city]) acc[curr.city] = {};
                        if (!acc[curr.city][curr.cinemaName]) acc[curr.city][curr.cinemaName] = {};
                        if (!acc[curr.city][curr.cinemaName][curr.showDate]) acc[curr.city][curr.cinemaName][curr.showDate] = [];
                        
                        acc[curr.city][curr.cinemaName][curr.showDate].push({ 
                            time: curr.showTime, 
                            available: curr.availableSeats,
                            id: curr.showtimeId 
                        });
                        
                        acc[curr.city][curr.cinemaName][curr.showDate].sort((a, b) => a.time.localeCompare(b.time));
                        return acc;
                    }, {});

                    setShowtimesData(grouped);
                    
                    const cities = Object.keys(grouped);
                    if (cities.length > 0) setSelectedCity(cities[0]);
                })
                .catch(error => console.error("Lỗi lấy lịch chiếu Modal:", error));
        } else {
            setShowtimesData({});
            setSelectedCity("");
        }
    }, [bookingMovie]);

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
    
    useEffect(() => {
        axios.get('http://localhost:8080/api/movies')
            .then(response => { 
                if (response.data && Array.isArray(response.data)) {
                    const sorted = response.data.sort((a, b) => (b.is_hot ? 1 : 0) - (a.is_hot ? 1 : 0));
                    setMovies(sorted);
                }
            })
            .catch(error => { console.error("Lỗi khi lấy dữ liệu phim:", error); });
    }, []);

    const getEmbedUrl = (url) => {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}?autoplay=1` : null;
    };

    const getPosterUrl = (posterUrl) => {
        if (!posterUrl) return 'https://via.placeholder.com/300x450?text=No+Image';
        try {
            return new URL(`../../assets/${posterUrl}`, import.meta.url).href;
        } catch (error) {
            return 'https://via.placeholder.com/300x450?text=Image+Error';
        }
    };

    const filteredMovies = (movies || []).filter(movie => {
        if (activeTab === 1) return movie.status === 'NOW_SHOWING';
        if (activeTab === 2) return movie.status === 'COMING_SOON';
        return false;
    });

    return (
        <>
            {/* 🔥 THANH NAV TRÊN CÙNG CHỈ DÀNH CHO ADMIN 🔥 */}
            {isAdmin && (
                <div style={{ backgroundColor: '#1e293b', padding: '12px 20px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', borderBottom: '3px solid #e50914' }}>
                    <span style={{ color: 'white', fontSize: '15px', fontWeight: 'bold' }}>
                        🛡️ Xin chào Quản trị viên Hệ thống!
                    </span>
                    <button 
                        onClick={() => navigate('/admin')}
                        style={{ backgroundColor: '#f59e0b', color: '#fff', border: 'none', padding: '8px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}
                    >
                        <Settings size={18} /> VÀO TRANG QUẢN TRỊ
                    </button>
                </div>
            )}

            <Hero />
            
            <div className="movie-section">
                <div className="tab-container">
                    <button 
                        className={activeTab === 1 ? "tab-btn active" : "tab-btn"} 
                        onClick={() => setActiveTab(1)}
                    >
                        PHIM ĐANG CHIẾU
                    </button>
                    <button 
                        className={activeTab === 2 ? "tab-btn active" : "tab-btn"} 
                        onClick={() => setActiveTab(2)}
                    >
                        PHIM SẮP CHIẾU
                    </button>
                </div>
                
                <div className="movie-grid">
                    {filteredMovies.map(movie => (
                        <div key={movie.movie_id || Math.random()} className="movie-card">
                            <div className="poster-wrap">
                                <img 
                                    src={getPosterUrl(movie.poster_url)}
                                    alt={movie.title}
                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/300x450?text=Error'; }}
                                />
                                {movie.is_hot && (
                                    <div className="hot-ribbon">
                                        <Flame size={14} fill="white" strokeWidth={2} /> HOT
                                    </div>
                                )}
                                <div className={`age-badge ${movie.age_rating || 'P'}`}>
                                    {movie.age_rating || 'P'}
                                </div>
                                <div className="play-overlay" onClick={() => setSelectedMovie(movie)}>
                                    <div className="play-circle">
                                        <Play fill="white" size={28} className="play-icon-svg" />
                                    </div>
                                </div>
                            </div>
                            
                            <div className="movie-info">
                                <h3 style={{cursor: 'pointer'}} onClick={() => navigate(`/movies/${movie.movie_id}`)}>
                                    {movie.title}
                                </h3>
                                <p className="meta-text"><b>Thể loại:</b> {movie.genre}</p>
                                <p className="meta-text"><b>Thời lượng:</b> {movie.duration || 0} phút</p>
                            </div>
                            
                            <div className="card-buttons">
                                {movie.status === 'NOW_SHOWING' && (
                                    <button 
                                        className="btn-buy-ticket"
                                        onClick={(e) => {
                                            e.stopPropagation(); 
                                            setBookingMovie(movie); 
                                        }}
                                    >
                                        <Ticket size={20} className="ticket-icon" />
                                        MUA VÉ
                                    </button>
                                )}

                                {movie.status === 'COMING_SOON' && (
                                    isReadyForAdvanceBooking(movie.release_date || movie.releaseDate) ? (
                                        <button 
                                            className="btn-buy-ticket"
                                            style={{ backgroundColor: '#e67e22' }}
                                            onClick={(e) => {
                                                e.stopPropagation(); 
                                                setBookingMovie(movie); 
                                            }}
                                        >
                                            <Ticket size={20} className="ticket-icon" />
                                            ĐẶT VÉ TRƯỚC
                                        </button>
                                    ) : (
                                        <div style={{ color: '#6A1B24', fontWeight: 'bold', fontSize: '14px', textAlign: 'center', padding: '10px 0', border: '1px dashed #ccc', borderRadius: '8px', width: '100%' }}>
                                            Khởi chiếu: {new Date(movie.release_date || movie.releaseDate).toLocaleDateString('vi-VN')}
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* MODAL TRAILER */}
                {selectedMovie && (
                    <div className="trailer-modal-overlay" onClick={() => setSelectedMovie(null)}>
                        <div className="beta-modal-content" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>TRAILER - {selectedMovie.title?.toUpperCase()}</h2>
                                <button className="beta-close-btn" onClick={() => setSelectedMovie(null)}>&times;</button>
                            </div>
                            <div className="video-wrapper">
                                <iframe src={getEmbedUrl(selectedMovie.trailer_url)} title="YouTube video player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                            </div>
                        </div>
                    </div>
                )}

                {/* MODAL MUA VÉ */}
                {bookingMovie && (
                    <div className="trailer-modal-overlay" onClick={() => setBookingMovie(null)}>
                        <div className="beta-modal-content booking-modal" style={{ maxWidth: '850px' }} onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>LỊCH CHIẾU - {bookingMovie.title?.toUpperCase()}</h2>
                                <button className="beta-close-btn" onClick={() => setBookingMovie(null)}>&times;</button>
                            </div>
                            
                            <div className="booking-modal-body" style={{ padding: '25px 30px' }}>
                                <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap', justifyContent: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 15px', border: '1px solid #ddd', borderRadius: '6px', minWidth: '180px', background: '#f9f9f9' }}>
                                        <MapPin size={18} color="#6A1B24"/>
                                        <select style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '16px', fontWeight: 'bold', color: '#333' }} value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)}>
                                            {availableCities.map(city => <option key={city} value={city}>{city}</option>)}
                                        </select>
                                    </div>
                                    
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 15px', border: '1px solid #ddd', borderRadius: '6px', minWidth: '220px', background: '#f9f9f9' }}>
                                        <select style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '16px', fontWeight: 'bold', color: '#333' }} value={selectedCinema} onChange={(e) => setSelectedCinema(e.target.value)}>
                                            {availableCinemas.length > 0 ? availableCinemas.map(cinema => <option key={cinema} value={cinema}>{cinema}</option>) : <option value="">Không có rạp</option>}
                                        </select>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 15px', border: '1px solid #ddd', borderRadius: '6px', minWidth: '150px', background: '#f9f9f9' }}>
                                        <CalendarDays size={18} color="#6A1B24"/>
                                        <select style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '16px', fontWeight: 'bold', color: '#333' }} value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}>
                                            {availableDates.length > 0 ? availableDates.map(date => <option key={date} value={date}>{date}</option>) : <option value="">Chưa có lịch</option>}
                                        </select>
                                    </div>
                                </div>

                                <h4 style={{ textAlign: 'center', fontSize: '22px', color: '#6A1B24', marginBottom: '20px', fontWeight: 'bold' }}>
                                    {selectedCinema || "Vui lòng chọn rạp"}
                                </h4>

                                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'center' }}>
                                    {availableTimes.length > 0 ? (
                                        availableTimes.map((slot, index) => (
                                            <button 
                                                key={index} 
                                                disabled={slot.available === 0}
                                                style={{ 
                                                    padding: '12px 25px', borderRadius: '8px', border: slot.available === 0 ? '1px solid #ddd' : '1px solid #ccc',
                                                    background: slot.available === 0 ? '#f5f5f5' : '#fff', cursor: slot.available === 0 ? 'not-allowed' : 'pointer',
                                                    display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '110px', transition: 'all 0.2s',
                                                    boxShadow: slot.available === 0 ? 'none' : '0 2px 5px rgba(0,0,0,0.05)'
                                                }}
                                                onMouseOver={(e) => { if(slot.available > 0) e.currentTarget.style.borderColor = '#6A1B24'; }}
                                                onMouseOut={(e) => { if(slot.available > 0) e.currentTarget.style.borderColor = '#ccc'; }}
                                                onClick={() => {
                                                    navigate('/seat-selection', { 
                                                        state: { movie: bookingMovie, cinema: selectedCinema, date: selectedDate, time: slot.time, showtimeId: slot.id } 
                                                    });
                                                }}
                                            >
                                                <span style={{ fontSize: '18px', fontWeight: 'bold', color: slot.available === 0 ? '#aaa' : '#333' }}>
                                                    {slot.time}
                                                </span>
                                                <span style={{ fontSize: '13px', color: slot.available === 0 ? '#aaa' : '#777', marginTop: '6px' }}>
                                                    {slot.available === 0 ? 'Hết vé' : `${slot.available} ghế trống`}
                                                </span>
                                            </button>
                                        ))
                                    ) : (
                                        <p style={{ color: '#666', fontStyle: 'italic', textAlign: 'center', width: '100%' }}>Không có suất chiếu nào phù hợp.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default HomePage;