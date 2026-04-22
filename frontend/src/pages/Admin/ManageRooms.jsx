import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FaPlus, FaTrash, FaEdit, FaDoorOpen, FaTimes } from 'react-icons/fa';
import './ManageRooms.css';

// ==========================================
// 1. COMPONENT MODAL (FORM TẠO/SỬA PHÒNG)
// ==========================================
const RoomFormModal = ({ isOpen, isEditing, currentData, cinemas, onClose, onSaveSuccess }) => {
    const [formData, setFormData] = useState(currentData);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => { setFormData(currentData); }, [currentData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.cinemaId) {
            alert("Vui lòng chọn Cụm Rạp!");
            return;
        }

        setIsLoading(true);
        try {
            const token = localStorage.getItem('accessToken');
            const method = isEditing ? 'put' : 'post';
            
            // Chú ý: Backend yêu cầu truyền cinemaId qua Query Param (?cinemaId=...)
            const url = isEditing 
                ? `http://localhost:8080/api/admin/rooms/${formData.id}?cinemaId=${formData.cinemaId}` 
                : `http://localhost:8080/api/admin/rooms?cinemaId=${formData.cinemaId}`;
            
            const payload = {
                name: formData.name,
                roomType: formData.roomType,
                totalSeats: parseInt(formData.totalSeats)
            };

            await axios[method](url, payload, { headers: { Authorization: `Bearer ${token}` } });
            onSaveSuccess(); 
        } catch (error) { 
            alert('Lỗi lưu phòng! ' + (error.response?.data?.message || 'Check Console.')); 
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h3 style={{ margin: 0, fontSize: '18px' }}>{isEditing ? 'SỬA THÔNG TIN PHÒNG' : 'THÊM PHÒNG MỚI'}</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', fontSize: '20px', cursor: 'pointer' }}><FaTimes /></button>
                </div>
                <form onSubmit={handleSubmit} className="form-body">
                    
                    <div>
                        <label className="form-label">Cụm Rạp (Cơ sở) *</label>
                        <select className="form-control" value={formData.cinemaId || ''} onChange={e=>setFormData({...formData, cinemaId: e.target.value})} required>
                            <option value="" disabled>-- Chọn Rạp --</option>
                            {cinemas.map(c => (
                                <option key={c.id} value={c.id}>{c.name} - {c.city}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="form-label">Tên Phòng *</label>
                        <input type="text" className="form-control" value={formData.name || ''} onChange={e=>setFormData({...formData, name: e.target.value})} placeholder="VD: Phòng số 1, Phòng IMAX..." required/>
                    </div>

                        <div>
                            <label className="form-label">Loại Phòng</label>
                            <select className="form-control" value={formData.roomType || 'STANDARD'} onChange={e=>setFormData({...formData, roomType: e.target.value})}>
                                <option value="STANDARD">Tiêu chuẩn (STANDARD)</option>
                                <option value="VIP">Cao cấp (VIP)</option>
                                <option value="IMAX">Màn hình cực đại (IMAX)</option>
                            </select>
                        </div>
                        
                        <div>
                            <label className="form-label">Sơ đồ ghế (Chỉ chọn lúc thêm)</label>
                            <select className="form-control" value={formData.totalSeats || 121} onChange={e=>setFormData({...formData, totalSeats: e.target.value})} disabled={isEditing} title={isEditing ? "Không thể đổi sơ đồ ghế sau khi đã tạo phòng" : ""}>
                                <option value="121">Rạp Lớn (121 Ghế - Từ A đến K)</option>
                                <option value="97">Rạp Nhỏ (97 Ghế - Từ A đến I)</option>
                            </select>
                        </div>
                    
                    
                    <div className="form-actions">
                        <button type="button" onClick={onClose} className="btn-cancel" disabled={isLoading}>Hủy</button>
                        <button type="submit" className="btn-primary" disabled={isLoading}>{isLoading ? 'Đang tạo sơ đồ...' : 'Lưu Phòng & Xếp Ghế'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ==========================================
// 2. COMPONENT BẢNG CHÍNH
// ==========================================
const ManageRooms = () => {
    const [rooms, setRooms] = useState([]);
    const [cinemas, setCinemas] = useState([]);
    const [modalState, setModalState] = useState({ isOpen: false, isEditing: false, data: null });

    const emptyForm = { id: null, name: '', roomType: 'STANDARD', totalSeats: 121, cinemaId: '' };

    // Tải danh sách Cụm Rạp
    const fetchCinemas = useCallback(async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/cinemas');
            setCinemas(Array.isArray(res.data) ? res.data : []);
        } catch (error) { console.error("Lỗi tải danh sách Rạp", error); }
    }, []);

    // Tải danh sách Phòng chiếu
    const fetchRooms = useCallback(async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const res = await axios.get('http://localhost:8080/api/admin/rooms', { headers: { Authorization: `Bearer ${token}` } });
            setRooms(Array.isArray(res.data) ? res.data : []);
        } catch (error) { console.error("Lỗi tải danh sách Phòng", error); }
    }, []);

    useEffect(() => { 
        fetchCinemas();
        fetchRooms(); 
    }, [fetchCinemas, fetchRooms]);

    const handleOpenModal = (r = null) => {
        if (r) {
            setModalState({
                isOpen: true, isEditing: true,
                data: {
                    id: r.id, 
                    name: r.name, 
                    roomType: r.roomType || 'STANDARD', 
                    totalSeats: r.totalSeats || 121, 
                    cinemaId: r.cinema?.id || ''
                }
            });
        } else {
            // Tự động chọn rạp đầu tiên nếu có
            const defaultCinemaId = cinemas.length > 0 ? cinemas[0].id : '';
            setModalState({ isOpen: true, isEditing: false, data: { ...emptyForm, cinemaId: defaultCinemaId } });
        }
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Xóa [${name}] sẽ XÓA TOÀN BỘ GHẾ bên trong. Bạn chắc chắn chứ?`)) {
            try {
                const token = localStorage.getItem('accessToken');
                await axios.delete(`http://localhost:8080/api/admin/rooms/${id}`, { headers: { Authorization: `Bearer ${token}` } });
                fetchRooms();
            } catch (error) { alert('Không thể xóa phòng này (Có thể đã có vé được đặt)!'); }
        }
    };

    return (
        <div className="room-admin-container">
            <div className="admin-header">
                <h2 className="admin-title"><FaDoorOpen /> QUẢN LÝ PHÒNG CHIẾU</h2>
                <button onClick={() => handleOpenModal()} className="btn-primary"><FaPlus /> Thêm Phòng Mới</button>
            </div>
            
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Tên Phòng</th>
                        <th>Thuộc Cụm Rạp</th>
                        <th>Loại Phòng</th>
                        <th>Sức chứa (Sơ đồ)</th>
                        <th style={{textAlign: 'center'}}>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {rooms.length === 0 ? (
                        <tr><td colSpan="5" style={{textAlign: 'center', padding: '30px'}}>Chưa có phòng nào!</td></tr>
                    ) : (
                        rooms.map((r, idx) => (
                            <tr key={`room-${r.id || idx}`}>
                                <td style={{fontWeight: 'bold', fontSize: '16px', color: 'var(--color-dark-burgundy)'}}>{r.name}</td>
                                <td><b>{r.cinema?.name}</b> <br/><span style={{fontSize: '13px', color: '#666'}}>{r.cinema?.city}</span></td>
                                <td>
                                    <span className={r.roomType === 'VIP' ? 'badge-vip' : 'badge-standard'}>
                                        {r.roomType || 'STANDARD'}
                                    </span>
                                </td>
                                <td><b style={{color: 'var(--color-primary-red)'}}>{r.totalSeats} Ghế</b></td>
                                <td style={{textAlign: 'center'}}>
                                    <button onClick={() => handleOpenModal(r)} className="action-btn" style={{color: 'var(--color-primary-red)'}} title="Sửa"><FaEdit/></button>
                                    <button onClick={() => handleDelete(r.id, r.name)} className="action-btn" style={{color: 'var(--color-dark-burgundy)'}} title="Xóa (Kèm Xóa Ghế)"><FaTrash/></button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {modalState.isOpen && (
                <RoomFormModal 
                    isOpen={modalState.isOpen} 
                    isEditing={modalState.isEditing} 
                    currentData={modalState.data}
                    cinemas={cinemas}
                    onClose={() => setModalState({ ...modalState, isOpen: false })}
                    onSaveSuccess={() => { setModalState({ ...modalState, isOpen: false }); fetchRooms(); }}
                />
            )}
        </div>
    );
};

export default ManageRooms;