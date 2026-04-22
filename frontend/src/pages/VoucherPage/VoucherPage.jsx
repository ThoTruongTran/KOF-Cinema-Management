import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './VoucherPage.css';

const VoucherPage = () => {
    const [vouchers, setVouchers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Gọi API lấy voucher từ Spring Boot
        const fetchVouchers = async () => {
            try {
                const token = localStorage.getItem('accessToken');
                const response = await axios.get('http://localhost:8080/api/vouchers', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setVouchers(response.data);
            } catch (error) {
                console.error("Lỗi lấy voucher:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchVouchers();
    }, []);

    // Hàm chuyển đổi ngày từ yyyy-mm-dd sang dd/mm/yyyy cho đẹp
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const parts = dateString.split('-');
        if (parts.length !== 3) return dateString;
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    };

    return (
        <div className="tab-content fade-in voucher-page-container">
            <h3 className="section-heading text-blue" style={{marginTop: '15px'}}>KHO VOUCHER CỦA BẠN</h3>
            
            {isLoading ? (
                <p style={{textAlign: 'center', color: '#666'}}>Đang tải kho voucher...</p>
            ) : vouchers.length > 0 ? (
                <div className="voucher-grid">
                    {vouchers.map(v => (
                        <div key={v.id} className="voucher-card-item">
                            <div className="voucher-left">
                                <div className="voucher-icon">{v.type === 'PERCENT' ? '%' : '₫'}</div>
                            </div>
                            <div className="voucher-right">
                                <h4>{v.title}</h4>
                                <div className="voucher-code-box">
                                    Mã: <strong>{v.code}</strong>
                                </div>
                                <p>Đơn tối thiểu: {v.minOrderValue.toLocaleString('vi-VN')}đ</p>
                                <p>HSD: {formatDate(v.expiryDate)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p style={{textAlign: 'center', color: '#999'}}>Hiện chưa có voucher nào!</p>
            )}
        </div>
    );
};

export default VoucherPage;