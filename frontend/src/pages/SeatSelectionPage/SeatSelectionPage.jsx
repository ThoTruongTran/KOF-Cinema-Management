import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';
import './SeatSelectionStyle.css';

const SeatSelectionPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    const { movie, cinema, date, time, showtimeId } = location.state || {};

    const [selectedSeats, setSelectedSeats] = useState([]);
    const [soldSeats, setSoldSeats] = useState([]); 
    const [heldSeats, setHeldSeats] = useState([]); 
    const [timeLeft, setTimeLeft] = useState(600);
    
    // 🔥 THÊM STATE NÀY ĐỂ NHẬN DIỆN KÍCH THƯỚC PHÒNG TỪ DATABASE
    const [roomLayoutSize, setRoomLayoutSize] = useState(121); // Mặc định 121

    useEffect(() => {
        if (!movie) navigate('/');
    }, [movie, navigate]);

    useEffect(() => {
        if (timeLeft <= 0) {
            alert("Đã hết thời gian giữ ghế. Vui lòng đặt lại từ đầu!");
            navigate(-1);
            return;
        }
        const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft, navigate]);

    // ==========================================
    // 1. GỌI API LẤY GHẾ VÀ XÁC ĐỊNH SƠ ĐỒ
    // ==========================================
    useEffect(() => {
        if (showtimeId) {
            const token = localStorage.getItem('accessToken'); 

            if (!token) {
                alert("Vui lòng đăng nhập để xem sơ đồ ghế!");
                navigate('/login'); 
                return;
            }

            axios.get(`http://localhost:8080/api/seats/showtime/${showtimeId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            .then(response => {
                const dbSeats = response.data; 
                
                if (Array.isArray(dbSeats)) {
                    // 🔥 XÁC ĐỊNH SIZE RẠP TỪ SỐ LƯỢNG GHẾ THỰC TẾ
                    setRoomLayoutSize(dbSeats.length <= 100 ? 97 : 121);

                    const sold = dbSeats.filter(s => (s.status || s.status_name) === 'SOLD').map(s => s.seatName || s.seat_name);
                    const held = dbSeats.filter(s => (s.status || s.status_name) === 'HELD').map(s => s.seatName || s.seat_name);
                    
                    setSoldSeats(sold);
                    setHeldSeats(held);
                } 
            })
            .catch(err => {
                if (err.response && (err.response.status === 401 || err.response.status === 403)) {
                    alert("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại!");
                    localStorage.removeItem('accessToken');
                    navigate('/login');
                }
            });
        }
    }, [showtimeId, navigate]);

    // =======================================================
    // 2. WEBSOCKET: LẮNG NGHE REAL-TIME
    // =======================================================
    useEffect(() => {
        if (!showtimeId) return;

        const socket = new SockJS('http://localhost:8080/ws');
        const stompClient = Stomp.over(socket);
        stompClient.debug = () => {};

        stompClient.connect({}, (frame) => {
            stompClient.subscribe(`/topic/showtime/${showtimeId}`, (message) => {
                const payload = JSON.parse(message.body);
                const updatedSeat = payload.seatName; 
                const newStatus = payload.status;     

                if (newStatus === 'SOLD') {
                    setSoldSeats(prev => prev.includes(updatedSeat) ? prev : [...prev, updatedSeat]);
                    setSelectedSeats(prev => prev.filter(id => id !== updatedSeat));
                    setHeldSeats(prev => prev.filter(id => id !== updatedSeat));
                } 
                else if (newStatus === 'HELD') {
                    setSelectedSeats(currentSelected => {
                        if (!currentSelected.includes(updatedSeat)) {
                            setHeldSeats(prev => prev.includes(updatedSeat) ? prev : [...prev, updatedSeat]);
                        }
                        return currentSelected; 
                    });
                } 
                else if (newStatus === 'AVAILABLE') {
                    setSoldSeats(prev => prev.filter(id => id !== updatedSeat));
                    setHeldSeats(prev => prev.filter(id => id !== updatedSeat));
                }
            });
        }, (error) => {});

        return () => {
            if (stompClient.connected) stompClient.disconnect();
        };
    }, [showtimeId]);

    // ==========================================
    // 3. CẤU HÌNH SƠ ĐỒ ĐỘNG (TỰ BIẾN HÌNH THEO DB)
    // ==========================================
    const seatPricing = { NORMAL: 65000, VIP: 85000, COUPLE: 150000 };
    const cssClassMap = { NORMAL: 'standard', VIP: 'vip', COUPLE: 'double' };

    let seatMap = [];
    let hiddenSeats = [];

    // 🔥 LOGIC TÁCH ĐÔI SƠ ĐỒ DỰA VÀO SIZE RẠP
    if (roomLayoutSize === 97) {
        seatMap = [
            { row: 'A', count: 12, type: 'NORMAL' }, { row: 'B', count: 12, type: 'NORMAL' },
            { row: 'C', count: 12, type: 'NORMAL' }, { row: 'D', count: 12, type: 'NORMAL' },
            { row: 'E', count: 12, type: 'VIP' },    { row: 'F', count: 12, type: 'VIP' },
            { row: 'G', count: 12, type: 'VIP' },    { row: 'H', count: 12, type: 'VIP' },
            { row: 'I', count: 6, type: 'COUPLE' },
        ];
        hiddenSeats = ['G1', 'G2', 'H1', 'H2', 'I1-I2']; // Khuyết 2 góc cuối và lối ra I
    } else {
        seatMap = [
            { row: 'A', count: 12, type: 'NORMAL' }, { row: 'B', count: 12, type: 'NORMAL' },
            { row: 'C', count: 12, type: 'NORMAL' }, { row: 'D', count: 12, type: 'NORMAL' },
            { row: 'E', count: 12, type: 'NORMAL' }, { row: 'F', count: 12, type: 'VIP' },
            { row: 'G', count: 12, type: 'VIP' },    { row: 'H', count: 12, type: 'VIP' },
            { row: 'I', count: 12, type: 'VIP' },    { row: 'J', count: 12, type: 'VIP' },
            { row: 'K', count: 6, type: 'COUPLE' },
        ];
        hiddenSeats = ['I1', 'I2', 'J1', 'J2', 'K1-K2']; // Khuyết 2 góc cuối và lối ra K
    }

    const rawTotalSeats = seatMap.reduce((acc, rowConfig) => acc + rowConfig.count, 0);
    const actualTotalSeats = rawTotalSeats - hiddenSeats.length; 
    const availableSeatsCount = actualTotalSeats - soldSeats.length - heldSeats.length - selectedSeats.length;

    const getSeatType = (row) => {
        const rowConfig = seatMap.find(r => r.row === row);
        return rowConfig ? rowConfig.type : 'NORMAL';
    };

    const handleSeatClick = (seatId) => {
        if (soldSeats.includes(seatId) || heldSeats.includes(seatId)) return;

        let newStatus = "";
        if (selectedSeats.includes(seatId)) {
            setSelectedSeats(prev => prev.filter(id => id !== seatId));
            newStatus = "AVAILABLE"; 
        } else {
            if (selectedSeats.length >= 8) {
                alert("Bạn chỉ được chọn tối đa 8 vé!");
                return;
            }
            setSelectedSeats(prev => [...prev, seatId]);
            newStatus = "HELD"; 
        }

        const token = localStorage.getItem('accessToken');
        axios.post(`http://localhost:8080/api/seats/update-status/${showtimeId}`, 
            { seatName: seatId, status: newStatus },
            { headers: { Authorization: `Bearer ${token}` } }
        ).catch(err => console.error("Lỗi phát sóng:", err));
    };

    const calculateTotal = () => {
        return selectedSeats.reduce((total, seatId) => {
            const row = seatId.charAt(0);
            return total + seatPricing[getSeatType(row)];
        }, 0);
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const getPosterUrl = (posterUrl) => {
        if (!posterUrl) return 'https://via.placeholder.com/150x220?text=No+Image';
        try { return new URL(`../../assets/${posterUrl}`, import.meta.url).href; } 
        catch (e) { return 'https://via.placeholder.com/150x220?text=Error'; }
    };

    if (!movie) return null;

    return (
        <div className="seat-selection-container">
            <div className="seat-main-content">
                <div className="seat-map-section">
                    <div className="screen-curve">MÀN HÌNH</div>
                    
                    <div style={{ textAlign: 'center', marginBottom: '25px', fontSize: '15px', color: '#555', fontWeight: 'bold' }}>
                        Trạng thái rạp: 
                        <span style={{ color: '#2e7d32', fontSize: '20px', marginLeft: '8px' }}>
                            {availableSeatsCount}
                        </span> 
                        <span style={{ color: '#888' }}> / {actualTotalSeats} ghế trống</span>
                    </div>
                    
                    <div className="seat-grid-wrapper">
                        <div className="seat-grid">
                            {seatMap.map((rowConfig) => (
                                <div key={rowConfig.row} className="seat-row">
                                    <span className="row-label">{rowConfig.row}</span>
                                    
                                    <div className="row-seats">
                                        {Array.from({ length: rowConfig.count }).map((_, index) => {
                                            const seatNumber = rowConfig.count - index; 
                                            let seatId = '';
                                            let displayLabel = '';
                                            
                                            if (rowConfig.type === 'COUPLE') {
                                                const rightSeat = seatNumber * 2 - 1;
                                                const leftSeat = seatNumber * 2;
                                                seatId = `${rowConfig.row}${rightSeat}-${rowConfig.row}${leftSeat}`;
                                                displayLabel = `${rightSeat}-${leftSeat}`;
                                            } else {
                                                seatId = `${rowConfig.row}${seatNumber}`;
                                                displayLabel = `${seatNumber}`;
                                            }

                                            if (hiddenSeats.includes(seatId)) {
                                                // 🔥 MỞ RỘNG ĐIỀU KIỆN ĐỂ BẮT ĐÚNG LỐI RA CHO RẠP NHỎ
                                                if (seatId === 'K1-K2' || seatId === 'I1-I2') {
                                                    return <div key={seatId} className="seat-placeholder exit-sign">LỐI RA</div>;
                                                }
                                                return <div key={seatId} className={`seat-placeholder ${cssClassMap[rowConfig.type]}`}></div>;
                                            }

                                            const isSold = soldSeats.includes(seatId);
                                            const isHeld = heldSeats.includes(seatId);
                                            const isSelected = selectedSeats.includes(seatId);
                                            
                                            let seatClass = `seat-btn ${cssClassMap[rowConfig.type]}`;
                                            if (isSold) seatClass += ' sold';
                                            else if (isSelected) seatClass += ' selected';
                                            else if (isHeld) seatClass += ' held';

                                            return (
                                                <button 
                                                    key={seatId} 
                                                    className={seatClass}
                                                    onClick={() => handleSeatClick(seatId)}
                                                    disabled={isSold || isHeld}
                                                    title={`Ghế ${seatId} - ${seatPricing[rowConfig.type].toLocaleString()}đ`}
                                                >
                                                    {displayLabel}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <span className="row-label">{rowConfig.row}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="seat-bottom-info">
                        <div className="legend-area">
                            <div className="legend-row">
                                <span className="legend-title">Loại ghế:</span>
                                <div className="legend-item"><div className="legend-seat standard"></div> Thường</div>
                                <div className="legend-item"><div className="legend-seat vip"></div> VIP</div>
                                <div className="legend-item"><div className="legend-seat double"></div> Đôi</div>
                            </div>
                            <div className="legend-row">
                                <span className="legend-title">Trạng thái:</span>
                                <div className="legend-item"><div className="legend-seat standard"></div> Trống</div>
                                <div className="legend-item"><div className="legend-seat standard selected"></div> Đang chọn</div>
                                <div className="legend-item"><div className="legend-seat standard held"></div> Đang giữ</div>
                                <div className="legend-item"><div className="legend-seat standard sold"></div> Đã bán</div>
                            </div>
                        </div>
                        <div className="timer-area">
                            <span>Thời gian giữ ghế:</span>
                            <span className="timer-countdown">{formatTime(timeLeft)}</span>
                        </div>
                    </div>
                </div>

                <div className="booking-summary">
                    <div className="summary-movie-info">
                        <img src={getPosterUrl(movie.poster_url)} alt="poster" className="summary-poster-small" />
                        <div className="summary-text-info">
                            <h3 className="summary-title">{movie.title}</h3>
                            <p className="summary-meta"><b>Thể loại:</b> {movie.genre}</p>
                            <p className="summary-meta"><b>Thời lượng:</b> {movie.duration} phút</p>
                        </div>
                    </div>
                    
                    <div className="summary-details">
                        <p><b>Rạp:</b> {cinema}</p>
                        <p><b>Suất chiếu:</b> {time} | {date}</p>
                        <div className="summary-seat-row">
                            <b>Ghế chọn:</b> 
                            <span className="seat-list">
                                {selectedSeats.length > 0 ? selectedSeats.join(', ') : '...'}
                            </span>
                        </div>
                    </div>

                    <div className="summary-total">
                        <span>Tổng tiền:</span>
                        <span className="total-price">{calculateTotal().toLocaleString('vi-VN')} đ</span>
                    </div>

                    <div className="summary-actions">
                        <button className="btn-back-outline" onClick={() => navigate(-1)}>QUAY LẠI</button>
                        <button 
                            className="btn-continue-checkout" 
                            disabled={selectedSeats.length === 0}
                            onClick={() => navigate('/checkout', { 
                                state: { 
                                    movie, cinema, date, time, showtimeId, 
                                    selectedSeats, 
                                    totalPrice: calculateTotal() 
                                } 
                            })}
                        >
                            ĐẶT VÉ
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SeatSelectionPage;