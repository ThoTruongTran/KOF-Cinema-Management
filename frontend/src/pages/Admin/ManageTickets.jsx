import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FaFileInvoiceDollar, FaSearch, FaEye, FaTrash, FaTimes, FaUserAlt, FaPhoneAlt } from 'react-icons/fa';
import './ManageTickets.css';

// ==========================================
// 1. MODAL XEM CHI TIẾT HÓA ĐƠN
// ==========================================
const TicketDetailModal = ({ isOpen, ticket, onClose }) => {
    if (!isOpen || !ticket) return null;

    const isCancelled = ticket.status === 'CANCELLED';

    return (
        <div className="modal-overlay">
            <div className="ticket-detail-modal">
                <div className={`ticket-top-red ${isCancelled ? 'bg-cancelled' : ''}`}>
                    <h3 style={{margin: 0, textTransform: 'uppercase'}}>
                        {isCancelled ? 'HÓA ĐƠN ĐÃ HỦY' : 'CHI TIẾT HÓA ĐƠN'}
                    </h3>
                    <span style={{fontSize: '13px', opacity: 0.9}}>Mã HĐ: #{ticket.id}</span>
                </div>
                <button onClick={onClose} style={{position: 'absolute', top: 15, right: 15, background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '20px'}}><FaTimes /></button>
                
                <div className="ticket-info-body">
                    <div className="detail-row">
                        <span className="detail-label">Khách hàng:</span>
                        <span className={`detail-value ${isCancelled ? 'text-strike' : ''}`}>{ticket.user?.fullName}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Số điện thoại:</span>
                        <span className={`detail-value ${isCancelled ? 'text-strike' : ''}`}>{ticket.user?.phone}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Phim:</span>
                        <span className={`detail-value ${isCancelled ? 'text-strike' : ''}`} style={{color: isCancelled ? '#999' : 'var(--color-primary-red)', fontSize: '16px'}}>
                            {ticket.showtime?.movie?.title}
                        </span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Cụm Rạp:</span>
                        <span className={`detail-value ${isCancelled ? 'text-strike' : ''}`}>{ticket.showtime?.room?.cinema?.name}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Phòng chiếu:</span>
                        <span className={`detail-value ${isCancelled ? 'text-strike' : ''}`} style={{color: isCancelled ? '#999' : 'var(--color-dark-burgundy)'}}>
                            {ticket.showtime?.room?.name}
                        </span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Suất chiếu:</span>
                        <span className={`detail-value ${isCancelled ? 'text-strike' : ''}`}>{ticket.showtime?.showTime} | {ticket.showtime?.showDate}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Danh sách ghế:</span>
                        <div style={{display: 'flex', gap: '5px', flexWrap: 'wrap', justifyContent: 'flex-end'}}>
                            {ticket.seats?.map((seat, i) => (
                                <span key={i} className={`badge-status ${isCancelled ? 'status-cancelled' : 'status-paid'}`}>{seat}</span>
                            ))}
                        </div>
                    </div>
                    <div className="detail-row" style={{border: 'none', marginTop: '20px', fontSize: '20px'}}>
                        <span className="detail-label" style={{color: '#333', fontWeight: 'bold'}}>TỔNG TIỀN:</span>
                        <span className={`detail-value ${isCancelled ? 'text-strike' : ''}`} style={{color: isCancelled ? '#999' : 'var(--color-primary-red)'}}>
                            {ticket.totalPrice?.toLocaleString('vi-VN')} đ
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ==========================================
// 2. TRANG QUẢN LÝ CHÍNH
// ==========================================
const ManageTickets = () => {
    const [tickets, setTickets] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchTickets = useCallback(async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const res = await axios.get('http://localhost:8080/api/admin/tickets', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTickets(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error("Lỗi tải danh sách hóa đơn:", error);
        }
    }, []);

    useEffect(() => { fetchTickets(); }, [fetchTickets]);

    const filteredTickets = tickets.filter(t => {
        const searchLower = searchTerm.toLowerCase();
        return (
            t.user?.fullName?.toLowerCase().includes(searchLower) ||
            t.user?.phone?.includes(searchTerm) ||
            t.showtime?.movie?.title?.toLowerCase().includes(searchLower) ||
            t.id.toString().includes(searchTerm) ||
            (t.seats && t.seats.join(', ').toLowerCase().includes(searchLower))
        );
    });

    const handleViewDetail = (ticket) => {
        setSelectedTicket(ticket);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("XÁC NHẬN: Hủy hóa đơn này, nhả ghế trống cho khách khác và lưu lịch sử đối soát?")) {
            try {
                const token = localStorage.getItem('accessToken');
                await axios.delete(`http://localhost:8080/api/admin/tickets/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                // Cập nhật State trực tiếp cho mượt thay vì load lại toàn bộ
                setTickets(prev => prev.map(ticket => 
                    ticket.id === id ? { ...ticket, status: 'CANCELLED' } : ticket
                ));

            } catch (error) { 
                alert("Lỗi hủy hóa đơn: " + (error.response?.data?.message || 'Check Console')); 
            }
        }
    };

    return (
        <div className="ticket-admin-container">
            <div className="admin-header">
                <h2 className="admin-title"><FaFileInvoiceDollar /> QUẢN LÝ HÓA ĐƠN</h2>
                
                <div className="search-box">
                    <FaSearch className="search-icon" />
                    <input 
                        type="text" 
                        className="search-input" 
                        placeholder="Tìm mã, tên khách, SĐT, ghế..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <table className="admin-table">
                <thead>
                    <tr>
                        <th style={{width: '100px'}}>Mã HĐ</th>
                        <th>Khách Hàng</th>
                        <th>Thông Tin Phim</th>
                        <th>Suất Chiếu</th>
                        <th style={{textAlign: 'center', width: '200px'}}>Các Ghế Đã Đặt</th>
                        <th>Tổng Tiền</th>
                        <th style={{textAlign: 'center'}}>Thao Tác</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredTickets.length === 0 ? (
                        <tr><td colSpan="7" style={{textAlign: 'center', padding: '50px', color: '#888'}}>Không có dữ liệu hóa đơn nào!</td></tr>
                    ) : (
                        filteredTickets.map((t) => {
                            const isCancelled = t.status === 'CANCELLED';

                            return (
                                <tr key={t.id} className={isCancelled ? 'row-cancelled' : ''}>
                                    <td>
                                        <b style={{color: isCancelled ? '#999' : 'var(--color-dark-burgundy)'}}>#{t.id}</b>
                                        {/* 🔥 HIỆN BADGE HỦY DƯỚI MÃ HÓA ĐƠN */}
                                        {isCancelled && <div className="status-cancelled-tag">ĐÃ HỦY</div>}
                                    </td>
                                    <td>
                                        <div className={isCancelled ? 'text-strike' : ''} style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
                                            <span style={{fontWeight: 'bold', color: isCancelled ? '#999' : '#333'}}><FaUserAlt size={10} color="#888"/> {t.user?.fullName}</span>
                                            <span style={{fontSize: '13px', color: '#666'}}><FaPhoneAlt size={10} color="#888"/> {t.user?.phone}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className={isCancelled ? 'text-strike' : ''} style={{display: 'flex', flexDirection: 'column'}}>
                                            <b style={{color: isCancelled ? '#999' : 'var(--color-dark-burgundy)', fontSize: '15px'}}>
                                                {t.showtime?.movie?.title}
                                            </b>
                                            <div style={{marginTop: '4px', fontSize: '13px'}}>
                                                <span style={{color: isCancelled ? '#999' : '#d32f2f', fontWeight: 'bold'}}>
                                                    {t.showtime?.room?.cinema?.name}
                                                </span>
                                                <span style={{color: '#666', marginLeft: '8px'}}>
                                                    — {t.showtime?.room?.name}
                                                </span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className={isCancelled ? 'text-strike' : ''}>
                                        <span style={{fontWeight: 'bold', color: isCancelled ? '#999' : 'var(--color-primary-red)'}}>{t.showtime?.showTime}</span><br/>
                                        <span style={{fontSize: '13px', color: '#888'}}>{t.showtime?.showDate}</span>
                                    </td>
                                    <td style={{textAlign: 'center'}}>
                                        <div style={{display: 'flex', flexWrap: 'wrap', gap: '5px', justifyContent: 'center'}}>
                                            {t.seats?.map((seat, idx) => (
                                                <span key={idx} className={`badge-status ${isCancelled ? 'status-cancelled' : 'status-paid'}`}>
                                                    {seat}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`price-text ${isCancelled ? 'text-strike' : ''}`} style={{color: isCancelled ? '#999' : ''}}>
                                            {t.totalPrice?.toLocaleString('vi-VN')} đ
                                        </span>
                                    </td>
                                    <td style={{textAlign: 'center'}}>
                                        <button className="action-btn" onClick={() => handleViewDetail(t)} title="Xem chi tiết"><FaEye /></button>
                                        
                                        {/* 🔥 ẨN NÚT THÙNG RÁC NẾU VÉ ĐÃ BỊ HỦY */}
                                        {!isCancelled && (
                                            <button className="action-btn" onClick={() => handleDelete(t.id)} title="Hủy Hóa Đơn (Nhả ghế)">
                                                <FaTrash />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })
                    )}
                </tbody>
            </table>

            <TicketDetailModal 
                isOpen={isModalOpen} 
                ticket={selectedTicket} 
                onClose={() => setIsModalOpen(false)} 
            />
        </div>
    );
};

export default ManageTickets;