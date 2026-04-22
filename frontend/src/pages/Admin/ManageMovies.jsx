import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FaPlus, FaTrash, FaEdit, FaFilm, FaTimes, FaFire, FaTrashRestore, FaArrowLeft } from 'react-icons/fa';
import './ManageMovies.css';

// ==========================================
// 1. COMPONENT MODAL (Form nhập liệu)
// ==========================================
const MovieFormModal = ({ isOpen, isEditing, currentData, onClose, onSaveSuccess }) => {
    const [formData, setFormData] = useState(currentData);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => { setFormData(currentData); }, [currentData]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const token = localStorage.getItem('accessToken');
            const url = isEditing 
                ? `http://localhost:8080/api/admin/movies/${formData.id}` 
                : 'http://localhost:8080/api/admin/movies';
            const method = isEditing ? 'put' : 'post';
            
            const payload = {
                title: formData.title,
                genre: formData.genre,
                duration: parseInt(formData.duration) || 0,
                release_date: formData.release_date,
                director: formData.director,
                actors: formData.actors,
                age_rating: formData.age_rating,
                language: formData.language,
                description: formData.description,
                is_hot: formData.is_hot,
                poster_url: formData.poster_url,
                trailer_url: formData.trailer_url,
                status: formData.status
            };

            await axios[method](url, payload, { headers: { Authorization: `Bearer ${token}` } });
            onSaveSuccess(); 
        } catch (error) { 
            alert('Lỗi lưu phim! ' + (error.response?.data?.message || 'Check Console.')); 
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h3>{isEditing ? 'SỬA THÔNG TIN PHIM' : 'THÊM PHIM MỚI'}</h3>
                    <button onClick={onClose} className="close-btn"><FaTimes /></button>
                </div>
                <form onSubmit={handleSubmit} className="form-body">
                    <div className="span-2">
                        <label className="form-label">Tên Phim *</label>
                        <input type="text" className="form-control" value={formData.title || ''} onChange={e=>setFormData({...formData, title: e.target.value})} required/>
                    </div>
                    <div>
                        <label className="form-label">Thể loại *</label>
                        <input type="text" className="form-control" value={formData.genre || ''} onChange={e=>setFormData({...formData, genre: e.target.value})} required/>
                    </div>

                    <div>
                        <label className="form-label">Đạo diễn</label>
                        <input type="text" className="form-control" value={formData.director || ''} onChange={e=>setFormData({...formData, director: e.target.value})} />
                    </div>
                    <div className="span-2">
                        <label className="form-label">Diễn viên</label>
                        <input type="text" className="form-control" value={formData.actors || ''} onChange={e=>setFormData({...formData, actors: e.target.value})} placeholder="Ngăn cách bằng dấu phẩy"/>
                    </div>

                    <div>
                        <label className="form-label">Thời lượng (Phút) *</label>
                        <input type="number" className="form-control" value={formData.duration || 0} onChange={e=>setFormData({...formData, duration: e.target.value})} required/>
                    </div>
                    <div>
                        <label className="form-label">Ngày khởi chiếu</label>
                        <input type="date" className="form-control" value={formData.release_date || ''} onChange={e=>setFormData({...formData, release_date: e.target.value})}/>
                    </div>
                    <div>
                        <label className="form-label">Ngôn ngữ</label>
                        <input type="text" className="form-control" value={formData.language || ''} onChange={e=>setFormData({...formData, language: e.target.value})} placeholder="VD: Phụ đề Tiếng Việt"/>
                    </div>

                    <div>
                        <label className="form-label">Độ tuổi</label>
                        <select className="form-control" value={formData.age_rating || 'P'} onChange={e=>setFormData({...formData, age_rating: e.target.value})}>
                            <option value="P">P (Mọi lứa tuổi)</option><option value="K">K (Dưới 13t cần phụ huynh)</option>
                            <option value="T13">T13 (Từ 13 tuổi)</option><option value="T16">T16 (Từ 16 tuổi)</option><option value="T18">T18 (Từ 18 tuổi)</option>
                        </select>
                    </div>
                    <div>
                        <label className="form-label">Trạng thái</label>
                        <select className="form-control" value={formData.status || 'NOW_SHOWING'} onChange={e=>setFormData({...formData, status: e.target.value})}>
                            <option value="NOW_SHOWING">Đang chiếu</option><option value="COMING_SOON">Sắp chiếu</option>
                        </select>
                    </div>
                    <div className="hot-checkbox-area">
                        <input type="checkbox" id="hotCheck" checked={formData.is_hot || false} onChange={e=>setFormData({...formData, is_hot: e.target.checked})}/>
                        <label htmlFor="hotCheck"><FaFire/> PHIM HOT</label>
                    </div>

                    <div className="span-3">
                        <label className="form-label">Mô tả Nội dung phim</label>
                        <textarea className="form-control" rows="3" value={formData.description || ''} onChange={e=>setFormData({...formData, description: e.target.value})}></textarea>
                    </div>

                    <div className="span-3">
                        <label className="form-label">Link Ảnh Poster (Tên file VD: movie.jpg)</label>
                        <input type="text" className="form-control" value={formData.poster_url || ''} onChange={e=>setFormData({...formData, poster_url: e.target.value})} placeholder="avenger.jpg"/>
                    </div>
                    <div className="span-3">
                        <label className="form-label">Link YouTube Trailer</label>
                        <input type="text" className="form-control" value={formData.trailer_url || ''} onChange={e=>setFormData({...formData, trailer_url: e.target.value})} placeholder="https://www.youtube.com/watch?v=..."/>
                    </div>
                    
                    <div className="form-actions span-3">
                        <button type="button" onClick={onClose} className="btn-cancel" disabled={isLoading}>Hủy</button>
                        <button type="submit" className="btn-primary" disabled={isLoading}>{isLoading ? 'Đang lưu...' : 'Lưu Phim'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ==========================================
// 2. COMPONENT QUẢN LÝ CHÍNH
// ==========================================
const ManageMovies = () => {
    const [movies, setMovies] = useState([]);
    const [modalState, setModalState] = useState({ isOpen: false, isEditing: false, data: null });
    const [isTrashView, setIsTrashView] = useState(false);

    const emptyForm = { 
        id: null, title: '', genre: '', duration: 120, release_date: '', director: '', actors: '', 
        age_rating: 'P', language: 'Tiếng Việt', description: '', is_hot: false, poster_url: '', trailer_url: '', status: 'NOW_SHOWING' 
    };

    const fetchMovies = useCallback(async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const res = await axios.get(`http://localhost:8080/api/admin/movies?isTrash=${isTrashView}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMovies(res.data);
        } catch (error) {
            console.error("Lỗi tải phim:", error);
        }
    }, [isTrashView]);

    useEffect(() => { fetchMovies(); }, [fetchMovies]);

    const handleOpenModal = (m = null) => {
        if (m) {
            setModalState({
                isOpen: true, isEditing: true,
                data: {
                    id: m.movie_id, title: m.title || '', genre: m.genre || '', duration: m.duration || 0, 
                    release_date: m.release_date ? m.release_date.substring(0, 10) : '', 
                    director: m.director || '', actors: m.actors || '', 
                    age_rating: m.age_rating || 'P', language: m.language || '', description: m.description || '', 
                    is_hot: m.is_hot || false, poster_url: m.poster_url || '', trailer_url: m.trailer_url || '', status: m.status || 'NOW_SHOWING'
                }
            });
        } else {
            setModalState({ isOpen: true, isEditing: false, data: emptyForm });
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Chuyển phim này vào thùng rác?")) return;
        try {
            const token = localStorage.getItem('accessToken');
            await axios.delete(`http://localhost:8080/api/admin/movies/${id}`, { 
                headers: { Authorization: `Bearer ${token}` } 
            });
            fetchMovies();
        } catch (err) { alert("Lỗi khi xóa!"); }
    };

    const handleRestore = async (id) => {
        if (!window.confirm("Khôi phục bộ phim này?")) return;
        try {
            const token = localStorage.getItem('accessToken');
            await axios.put(`http://localhost:8080/api/admin/movies/${id}/restore`, {}, { 
                headers: { Authorization: `Bearer ${token}` } 
            });
            fetchMovies();
        } catch (err) { alert("Lỗi khi khôi phục!"); }
    };

    return (
        <div className="movie-admin-container">
            <div className="admin-header">
                <h2 className="admin-title">
                    <FaFilm /> {isTrashView ? 'THÙNG RÁC PHIM' : 'QUẢN LÝ PHIM'}
                </h2>
                <div className="header-actions">
                    <button onClick={() => setIsTrashView(!isTrashView)} className="btn-cancel">
                        {isTrashView ? <><FaArrowLeft /> Quay lại</> : <><FaTrash /> Thùng rác</>}
                    </button>
                    {!isTrashView && (
                        <button onClick={() => handleOpenModal()} className="btn-primary">
                            <FaPlus /> Thêm Phim
                        </button>
                    )}
                </div>
            </div>
            
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Poster</th>
                        <th>Tên Phim</th>
                        <th style={{textAlign: 'center'}}>HOT</th>
                        <th style={{textAlign: 'center'}}>Độ tuổi</th>
                        <th style={{textAlign: 'center'}}>Trạng thái</th>
                        <th style={{textAlign: 'center'}}>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {movies.length === 0 ? (
                        <tr><td colSpan="6" className="empty-cell">
                            {isTrashView ? "Thùng rác trống rỗng!" : "Chưa có phim nào trong danh sách!"}
                        </td></tr>
                    ) : (
                        movies.map((m) => {
                            let finalImgUrl = 'https://via.placeholder.com/60x85?text=Loi+Anh';
                            if (m.poster_url) {
                                try {
                                    finalImgUrl = new URL(`../../assets/${m.poster_url}`, import.meta.url).href;
                                } catch (err) { console.error("Lỗi load ảnh:", m.poster_url); }
                            }

                            return (
                                <tr key={m.movie_id}>
                                    <td>
                                        <div className="poster-preview" style={{ backgroundImage: `url('${finalImgUrl}')` }}/>
                                    </td>
                                    <td style={{fontWeight: 'bold', fontSize: '16px'}}>{m.title}</td>
                                    <td style={{textAlign: 'center'}}>{m.is_hot && <FaFire color="var(--color-primary-red)" size={20}/>}</td>
                                    <td style={{textAlign: 'center'}}><b style={{color: 'var(--color-primary-red)'}}>{m.age_rating}</b></td>
                                    <td style={{textAlign: 'center'}}>
                                        <span className={m.status === 'NOW_SHOWING' ? 'status-now' : 'status-soon'}>
                                            {m.status === 'NOW_SHOWING' ? 'ĐANG CHIẾU' : 'SẮP CHIẾU'}
                                        </span>
                                    </td>
                                    <td style={{textAlign: 'center'}}>
                                        {!isTrashView ? (
                                            <>
                                                <button onClick={() => handleOpenModal(m)} className="action-btn edit-color" title="Sửa"><FaEdit/></button>
                                                <button onClick={() => handleDelete(m.movie_id)} className="action-btn delete-color" title="Xóa"><FaTrash/></button>
                                            </>
                                        ) : (
                                            <button onClick={() => handleRestore(m.movie_id)} className="action-btn restore-color" title="Khôi phục">
                                                <FaTrashRestore size={22}/>
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )
                        })
                    )}
                </tbody>
            </table>

            {modalState.isOpen && (
                <MovieFormModal 
                    isOpen={modalState.isOpen} isEditing={modalState.isEditing} currentData={modalState.data}
                    onClose={() => setModalState({ ...modalState, isOpen: false })}
                    onSaveSuccess={() => { setModalState({ ...modalState, isOpen: false }); fetchMovies(); }}
                />
            )}
        </div>
    );
};

export default ManageMovies;