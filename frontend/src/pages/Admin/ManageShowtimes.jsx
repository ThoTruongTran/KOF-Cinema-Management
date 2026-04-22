import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FaPlus, FaTrash, FaEdit, FaCalendarAlt, FaTimes } from 'react-icons/fa';
import './ManageShowtimes.css';

// ==========================================
// 1. COMPONENT MODAL (TÁCH RIÊNG CHỐNG GIẬT)
// ==========================================
const ShowtimeFormModal = ({ isOpen, isEditing, currentData, movies, cinemas, rooms, onClose, onSaveSuccess }) => {
    const [formData, setFormData] = useState(currentData);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => { setFormData(currentData); }, [currentData]);

    if (!isOpen) return null;

    // Lọc danh sách phòng theo Rạp đã chọn
    const filteredRooms = rooms.filter(r => r.cinema?.id === parseInt(formData.cinemaId));

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.movieId || !formData.roomId || !formData.showDate || !formData.showTime) {
            alert("Vui lòng điền đầy đủ thông tin!"); return;
        }

        setIsLoading(true);
        try {
            const token = localStorage.getItem('accessToken');
            const method = isEditing ? 'put' : 'post';
            const url = isEditing 
                ? `http://localhost:8080/api/admin/showtimes/${formData.id}` 
                : `http://localhost:8080/api/admin/showtimes`;
            
            // Format chuẩn gửi xuống Backend
            const payload = {
                movieId: parseInt(formData.movieId),
                roomId: parseInt(formData.roomId),
                showDate: formData.showDate,
                showTime: formData.showTime + ":00" // Backend thường đòi định dạng HH:mm:ss
            };

            await axios[method](url, payload, { headers: { Authorization: `Bearer ${token}` } });
            onSaveSuccess(); 
        } catch (error) { 
            alert('Lỗi lưu suất chiếu! ' + (error.response?.data?.message || 'Check Console.')); 
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h3 style={{ margin: 0, fontSize: '18px' }}>{isEditing ? 'SỬA SUẤT CHIẾU' : 'THÊM SUẤT CHIẾU MỚI'}</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', fontSize: '20px', cursor: 'pointer' }}><FaTimes /></button>
                </div>
                <form onSubmit={handleSubmit} className="form-body">
                    
                    <div className="full-width">
                        <label className="form-label">Chọn Phim *</label>
                        <select className="form-control" value={formData.movieId} onChange={e=>setFormData({...formData, movieId: e.target.value})} required>
                            <option value="" disabled>-- Chọn Phim Đang/Sắp Chiếu --</option>
                            {movies.map(m => (
                                <option key={m.id || m.movie_id} value={m.id || m.movie_id}>{m.title}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="form-label">Chọn Cụm Rạp *</label>
                        <select className="form-control" value={formData.cinemaId} onChange={e=>{
                            setFormData({...formData, cinemaId: e.target.value, roomId: ''}) // Đổi rạp thì reset phòng
                        }} required>
                            <option value="" disabled>-- Chọn Rạp --</option>
                            {cinemas.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="form-label">Chọn Phòng *</label>
                        <select className="form-control" value={formData.roomId} onChange={e=>setFormData({...formData, roomId: e.target.value})} disabled={!formData.cinemaId} required>
                            <option value="" disabled>{formData.cinemaId ? '-- Chọn Phòng --' : 'Vui lòng chọn Rạp trước'}</option>
                            {filteredRooms.map(r => (
                                <option key={r.id} value={r.id}>{r.name} ({r.roomType})</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="form-label">Ngày chiếu *</label>
                        <input type="date" className="form-control" value={formData.showDate} onChange={e=>setFormData({...formData, showDate: e.target.value})} required/>
                    </div>
                    
                    <div>
                        <label className="form-label">Giờ chiếu *</label>
                        <input type="time" className="form-control" value={formData.showTime} onChange={e=>setFormData({...formData, showTime: e.target.value})} required/>
                    </div>
                    
                    <div className="form-actions">
                        <button type="button" onClick={onClose} className="btn-cancel" disabled={isLoading}>Hủy</button>
                        <button type="submit" className="btn-primary" disabled={isLoading}>{isLoading ? 'Đang lưu...' : 'Lưu Suất Chiếu'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ==========================================
// 2. COMPONENT BẢNG CHÍNH
// ==========================================
const ManageShowtimes = () => {
    const [showtimes, setShowtimes] = useState([]);
    const [movies, setMovies] = useState([]);
    const [cinemas, setCinemas] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [modalState, setModalState] = useState({ isOpen: false, isEditing: false, data: null });

    const emptyForm = { id: null, movieId: '', cinemaId: '', roomId: '', showDate: '', showTime: '' };

    // Tải dữ liệu tham chiếu (Phim, Rạp, Phòng)
    const fetchDropdownData = useCallback(async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const headers = { Authorization: `Bearer ${token}` };
            
            const [moviesRes, cinemasRes, roomsRes] = await Promise.all([
                axios.get('http://localhost:8080/api/movies'),
                axios.get('http://localhost:8080/api/cinemas'),
                axios.get('http://localhost:8080/api/admin/rooms', { headers })
            ]);
            
            setMovies(Array.isArray(moviesRes.data?.data || moviesRes.data) ? (moviesRes.data?.data || moviesRes.data) : []);
            setCinemas(Array.isArray(cinemasRes.data) ? cinemasRes.data : []);
            setRooms(Array.isArray(roomsRes.data) ? roomsRes.data : []);
        } catch (error) { console.error("Lỗi tải dữ liệu dropdown", error); }
    }, []);

    // Tải danh sách Suất chiếu
    const fetchShowtimes = useCallback(async () => {
        try {
            const token = localStorage.getItem('accessToken');
            // DÙNG API ADMIN NHÉ
            const res = await axios.get('http://localhost:8080/api/admin/showtimes', { headers: { Authorization: `Bearer ${token}` } });
            setShowtimes(Array.isArray(res.data) ? res.data : []);
        } catch (error) { console.error("Lỗi tải danh sách Suất chiếu", error); }
    }, []);

    useEffect(() => { 
        fetchDropdownData();
        fetchShowtimes(); 
    }, [fetchDropdownData, fetchShowtimes]);

    const handleOpenModal = (st = null) => {
        if (st) {
            // Ép cắt bỏ giây từ 19:30:00 -> 19:30 để đẩy vào the <input type="time">
            let timeFmt = st.showTime || '';
            if (timeFmt.length > 5) timeFmt = timeFmt.substring(0, 5); 

            setModalState({
                isOpen: true, isEditing: true,
                data: {
                    id: st.id, 
                    movieId: st.movie?.id || st.movie?.movie_id || '', 
                    cinemaId: st.room?.cinema?.id || '',
                    roomId: st.room?.id || '', 
                    showDate: st.showDate || '', 
                    showTime: timeFmt 
                }
            });
        } else {
            setModalState({ isOpen: true, isEditing: false, data: emptyForm });
        }
    };

    const handleDelete = async (id, movieTitle) => {
        if (window.confirm(`Xóa suất chiếu phim [${movieTitle}]? Hành động này sẽ ảnh hưởng nếu khách đã mua vé!`)) {
            try {
                const token = localStorage.getItem('accessToken');
                await axios.delete(`http://localhost:8080/api/admin/showtimes/${id}`, { headers: { Authorization: `Bearer ${token}` } });
                fetchShowtimes();
            } catch (error) { alert('Không thể xóa suất chiếu này!'); }
        }
    };

    return (
        <div className="showtime-admin-container">
            <div className="admin-header">
                <h2 className="admin-title"><FaCalendarAlt /> QUẢN LÝ SUẤT CHIẾU</h2>
                <button onClick={() => handleOpenModal()} className="btn-primary"><FaPlus /> Lên Lịch Chiếu</button>
            </div>
            
            <table className="admin-table">
                <thead>
                    <tr>
                        <th style={{width: '60px'}}>Phim</th>
                        <th>Thông Tin Phim</th>
                        <th>Rạp & Phòng</th>
                        <th>Thời Gian Chiếu</th>
                        <th style={{textAlign: 'center'}}>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {showtimes.length === 0 ? (
                        <tr><td colSpan="5" style={{textAlign: 'center', padding: '30px', color: 'var(--color-dark-burgundy)'}}>Chưa có suất chiếu nào được lên lịch!</td></tr>
                    ) : (
                        showtimes.map((st, idx) => {
                            // Dùng bùa Vite cho ảnh
                            let imgUrl = 'https://via.placeholder.com/45x65?text=Img';
                            if (st.movie?.posterUrl || st.movie?.poster_url) {
                                try { imgUrl = new URL(`../../assets/${st.movie.posterUrl || st.movie.poster_url}`, import.meta.url).href; } catch(e){}
                            }

                            return (
                                <tr key={`showtime-${st.id || idx}`}>
                                    <td><img src={imgUrl} alt="poster" className="poster-thumbnail"/></td>
                                    <td><b style={{fontSize: '16px', color: 'var(--color-dark-burgundy)'}}>{st.movie?.title}</b> <br/><span style={{fontSize: '13px', color: '#666'}}>{st.movie?.duration} phút</span></td>
                                    <td><b>{st.room?.cinema?.name}</b> <br/><span style={{color: 'var(--color-primary-red)'}}>{st.room?.name}</span></td>
                                    <td>
                                        <span className="badge-time">{st.showTime?.substring(0, 5)}</span>
                                        <span className="badge-date">{st.showDate}</span>
                                    </td>
                                    <td style={{textAlign: 'center'}}>
                                        <button onClick={() => handleOpenModal(st)} className="action-btn" style={{color: 'var(--color-primary-red)'}} title="Sửa"><FaEdit/></button>
                                        <button onClick={() => handleDelete(st.id, st.movie?.title)} className="action-btn" style={{color: 'var(--color-dark-burgundy)'}} title="Xóa"><FaTrash/></button>
                                    </td>
                                </tr>
                            )
                        })
                    )}
                </tbody>
            </table>

            {modalState.isOpen && (
                <ShowtimeFormModal 
                    isOpen={modalState.isOpen} 
                    isEditing={modalState.isEditing} 
                    currentData={modalState.data}
                    movies={movies}
                    cinemas={cinemas}
                    rooms={rooms}
                    onClose={() => setModalState({ ...modalState, isOpen: false })}
                    onSaveSuccess={() => { setModalState({ ...modalState, isOpen: false }); fetchShowtimes(); }}
                />
            )}
        </div>
    );
};

export default ManageShowtimes;