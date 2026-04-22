import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaUserAlt, FaMoneyCheckAlt, FaWallet, FaCheckCircle } from 'react-icons/fa';
import axios from 'axios';
import { Lucid, Blockfrost } from 'lucid-cardano';
import './CheckoutStyle.css';

const TADA_PER_SEAT = 15;
const LOVELACE_PER_ADA = 1000000n;
const BLOCKFROST_URL = import.meta.env.VITE_BLOCKFROST_URL || 'https://cardano-preview.blockfrost.io/api/v0';
const BLOCKFROST_KEY = import.meta.env.VITE_BLOCKFROST_KEY || 'previewYo2MqgqvZgJC8L6HW9p8YVnV2LYrVaSQ';
const CARDANO_RECEIVER_ADDRESS = import.meta.env.VITE_CARDANO_RECEIVER_ADDRESS || 'addr_test1qp3lxm8qfq3ss4wgndkr4vun59aq7c9zs94j079q9nm45xfue39xu6nmpqk9uzpm3mkz0mgq2eaz6hghvw6kvvvjsx4sacdu8h';

const CheckoutPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { movie, cinema, date, time, selectedSeats, totalPrice } = location.state || {};

    const [paymentMethod, setPaymentMethod] = useState('vnpay');
    const [userInfo, setUserInfo] = useState({
        fullName: '',
        email: '',
        phone: ''
    });

    const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
    const [availableVouchers, setAvailableVouchers] = useState([]);
    const [appliedVoucher, setAppliedVoucher] = useState(null);
    const [discountAmount, setDiscountAmount] = useState(0);

    const [lucid, setLucid] = useState(null);
    const [walletAddress, setWalletAddress] = useState('');
    const [tAdaBalance, setTAdaBalance] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!movie || !selectedSeats || selectedSeats.length === 0) {
            navigate('/');
            return;
        }

        const userStr = localStorage.getItem('user');
        if (userStr && userStr !== 'undefined' && userStr !== 'null') {
            try {
                const user = JSON.parse(userStr);
                setUserInfo({
                    fullName: user.fullName || '',
                    email: user.email || '',
                    phone: user.phone || user.phoneNumber || ''
                });
            } catch (error) {
                console.error('Lỗi parse user data:', error);
            }
        }
    }, [movie, navigate, selectedSeats]);

    useEffect(() => {
        if (paymentMethod === 'cardano') {
            initCardanoWallet(false).catch((err) => {
                console.warn("Lỗi khởi tạo ví:", err.message);
            });
        }
    }, [paymentMethod]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setUserInfo((prev) => ({ ...prev, [name]: value }));
    };

    const initCardanoWallet = async (showSuccessMessage = false) => {
        if (!window.cardano || !window.cardano.eternl) {
            throw new Error('Chưa phát hiện ví Eternl. Hãy cài extension Eternl để thanh toán tADA.');
        }

        const lucidInstance = await Lucid.new(
            new Blockfrost(BLOCKFROST_URL, BLOCKFROST_KEY),
            'Preview'
        );

        const api = await window.cardano.eternl.enable();
        lucidInstance.selectWallet(api);

        const addr = await lucidInstance.wallet.address();
        const utxos = await lucidInstance.wallet.getUtxos();
        const totalLovelace = utxos.reduce((acc, utxo) => acc + (utxo.assets.lovelace || 0n), 0n);

        setLucid(lucidInstance);
        setWalletAddress(addr);
        setTAdaBalance(Number(totalLovelace) / Number(LOVELACE_PER_ADA));

        if (showSuccessMessage) {
            alert('Đã kết nối ví Eternl thành công.');
        }

        return {
            lucidInstance,
            address: addr,
            balance: totalLovelace
        };
    };

    const openVoucherModal = async () => {
        setIsVoucherModalOpen(true);
        const token = localStorage.getItem('accessToken');
        try {
            const response = await axios.get('http://localhost:8080/api/vouchers', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAvailableVouchers(response.data);
        } catch (error) {
            console.error('Lỗi tải kho voucher:', error);
            setAvailableVouchers([
                { code: 'GIAM50K', discountValue: 50000, minOrderValue: 200000, description: 'Giảm 50.000đ cho đơn từ 200K' },
                { code: 'HOCSINH', discountValue: 20000, minOrderValue: 50000, description: 'Giảm 20.000đ cho học sinh sinh viên' },
                { code: 'KOFVIP', discountValue: 100000, minOrderValue: 500000, description: 'Giảm 100.000đ cho đơn từ 500K' }
            ]);
        }
    };

    const handleSelectVoucher = (voucher) => {
        const minOrder = voucher.minOrderValue || voucher.min_order_value || 0;
        const discount = voucher.discountValue || voucher.discount_value || 0;

        if (totalPrice < minOrder) {
            alert(`Đơn hàng chưa đạt mức tối thiểu ${minOrder.toLocaleString('vi-VN')}đ để dùng mã này.`);
            return;
        }

        setAppliedVoucher(voucher);
        setDiscountAmount(discount);
        setIsVoucherModalOpen(false);
    };

    const effectiveDiscountAmount = paymentMethod === 'cardano' ? 0 : discountAmount;
    const finalPrice = totalPrice - effectiveDiscountAmount > 0 ? totalPrice - effectiveDiscountAmount : 0;
    const tadaTotal = (selectedSeats?.length || 0) * TADA_PER_SEAT;

    const submitCardanoPayment = async () => {
        if (!CARDANO_RECEIVER_ADDRESS) {
            throw new Error('Thiếu địa chỉ ví nhận tiền. Hãy cấu hình VITE_CARDANO_RECEIVER_ADDRESS.');
        }

        let walletContext = { lucidInstance: lucid, address: walletAddress };
        if (!walletContext.lucidInstance || !walletContext.address) {
            walletContext = await initCardanoWallet(false);
        }

        const requiredLovelace = BigInt(tadaTotal) * LOVELACE_PER_ADA;
        const currentBalanceLovelace = BigInt(Math.floor(tAdaBalance * Number(LOVELACE_PER_ADA)));

        if (currentBalanceLovelace < requiredLovelace) {
            throw new Error(`Số dư ví không đủ. Cần ${tadaTotal} tADA để thanh toán.`);
        }

        const tx = await walletContext.lucidInstance
            .newTx()
            .payToAddress(CARDANO_RECEIVER_ADDRESS, { lovelace: requiredLovelace })
            .complete();

        const signedTx = await tx.sign().complete();
        const txHash = await signedTx.submit();

        const refreshedUtxos = await walletContext.lucidInstance.wallet.getUtxos();
        const refreshedLovelace = refreshedUtxos.reduce((acc, utxo) => acc + (utxo.assets.lovelace || 0n), 0n);
        setTAdaBalance(Number(refreshedLovelace) / Number(LOVELACE_PER_ADA));

        return txHash;
    };

    const handleCheckout = async () => {
        if (!userInfo.fullName || !userInfo.email || !userInfo.phone) {
            alert('Vui lòng điền đầy đủ thông tin liên hệ để nhận vé.');
            return;
        }

        setIsSubmitting(true);

        const userStr = localStorage.getItem('user');
        const currentUser = (userStr && userStr !== 'undefined' && userStr !== 'null') ? JSON.parse(userStr) : null;

        try {
            let transactionHash = null;
            if (paymentMethod === 'cardano') {
                transactionHash = await submitCardanoPayment();
            }

            const orderPayload = {
                userId: currentUser ? currentUser.id : null,
                showtimeId: location.state?.showtimeId,
                seatNames: selectedSeats,
                customerName: userInfo.fullName,
                customerEmail: userInfo.email,
                customerPhone: userInfo.phone,
                paymentMethod,
                voucherCode: appliedVoucher ? appliedVoucher.code : null,
                totalPrice: finalPrice,
                tadaAmount: paymentMethod === 'cardano' ? tadaTotal : null,
                transactionHash
            };

            const token = localStorage.getItem('accessToken');
            const response = await axios.post('http://localhost:8080/api/tickets/book', orderPayload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.status === 200 || response.status === 201) {
                alert(
                    paymentMethod === 'cardano'
                        ? `Thanh toán ${tadaTotal} tADA thành công. Vé đã được lưu vào hệ thống.`
                        : 'Thanh toán thành công. Vé đã được lưu vào hệ thống.'
                );
                navigate('/');
            }
        } catch (error) {
            console.error('Lỗi khi thanh toán:', error);
            alert('Có lỗi xảy ra khi thanh toán: ' + (error.response?.data?.message || error.message || 'Vui lòng thử lại.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!movie) return null;

    return (
        <div className="checkout-container">
            <h1 className="checkout-page-title">THANH TOÁN HÓA ĐƠN</h1>

            <div className="checkout-layout">
                <div className="checkout-left">
                    <div className="checkout-block">
                        <h2 className="block-title"><FaUserAlt className="block-icon" /> Thông Tin Liên Hệ</h2>
                        <p className="block-subtitle">Vé điện tử sẽ được gửi về email và số điện thoại này.</p>

                        <div className="form-group">
                            <label>Họ và tên</label>
                            <input type="text" name="fullName" value={userInfo.fullName} onChange={handleInputChange} placeholder="Nhập họ tên của bạn" />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" name="email" value={userInfo.email} onChange={handleInputChange} placeholder="example@domain.com" />
                            </div>
                            <div className="form-group">
                                <label>Số điện thoại</label>
                                <input type="tel" name="phone" value={userInfo.phone} onChange={handleInputChange} placeholder="09xxxxxxx" />
                            </div>
                        </div>
                    </div>

                    <div className="checkout-block">
                        <h2 className="block-title"><FaMoneyCheckAlt className="block-icon" /> Phương Thức Thanh Toán</h2>

                        <div className="payment-methods-grid">
                            <div className={`payment-card ${paymentMethod === 'vnpay' ? 'active' : ''}`} onClick={() => setPaymentMethod('vnpay')}>
                                <div className="payment-logo vnpay-logo">VNPAY</div>
                                <div className="payment-name">Thẻ ATM / VNPAY-QR</div>
                                {paymentMethod === 'vnpay' && <FaCheckCircle className="check-icon" />}
                            </div>

                            <div className={`payment-card ${paymentMethod === 'momo' ? 'active' : ''}`} onClick={() => setPaymentMethod('momo')}>
                                <div className="payment-logo momo-logo">MoMo</div>
                                <div className="payment-name">Ví điện tử MoMo</div>
                                {paymentMethod === 'momo' && <FaCheckCircle className="check-icon" />}
                            </div>

                            <div className={`payment-card ${paymentMethod === 'credit' ? 'active' : ''}`} onClick={() => setPaymentMethod('credit')}>
                                <div className="payment-logo credit-logo">VISA</div>
                                <div className="payment-name">Thẻ Visa / Mastercard</div>
                                {paymentMethod === 'credit' && <FaCheckCircle className="check-icon" />}
                            </div>

                            <div className={`payment-card web3-card ${paymentMethod === 'cardano' ? 'active' : ''}`} onClick={() => setPaymentMethod('cardano')}>
                                <div className="payment-logo ada-logo"><FaWallet size={24} /> tADA</div>
                                <div className="payment-name">Ví Cardano (Web3)</div>
                                {paymentMethod === 'cardano' && <FaCheckCircle className="check-icon" />}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="checkout-right">
                    <div className="booking-summary checkout-summary">
                        <h2 className="summary-main-title">THÔNG TIN ĐƠN HÀNG</h2>

                        <div className="summary-movie-info">
                            <h3 className="summary-title">{movie.title}</h3>
                            <p className="summary-meta"><b>Thể loại:</b> {movie.genre}</p>
                            <p className="summary-meta"><b>Thời lượng:</b> {movie.duration} phút</p>
                        </div>

                        <div className="summary-details">
                            <p><b>Rạp:</b> {cinema}</p>
                            <p><b>Suất chiếu:</b> {time} | {date}</p>
                            <div className="summary-seat-row">
                                <b>Ghế đã chọn ({selectedSeats.length} vé):</b>
                                <span className="seat-list">{selectedSeats.join(', ')}</span>
                            </div>
                        </div>

                        <div style={{ padding: '15px 0', borderTop: '1px dashed #ddd', borderBottom: '1px dashed #ddd', margin: '15px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '20px' }}>Voucher</span>
                                <span style={{ fontWeight: 'bold', color: '#333' }}>Kho Voucher</span>
                            </div>

                            {appliedVoucher ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span style={{ color: '#e50914', fontWeight: 'bold', border: '1px solid #e50914', padding: '2px 8px', borderRadius: '4px', fontSize: '13px' }}>
                                        {appliedVoucher.code}
                                    </span>
                                    <span
                                        onClick={() => { setAppliedVoucher(null); setDiscountAmount(0); }}
                                        style={{ cursor: 'pointer', color: '#888', fontSize: '12px', textDecoration: 'underline' }}
                                    >
                                        Bỏ chọn
                                    </span>
                                </div>
                            ) : (
                                <button
                                    onClick={openVoucherModal}
                                    style={{
                                        padding: '6px 12px',
                                        backgroundColor: '#fff',
                                        color: '#0056b3',
                                        border: '1px solid #0056b3',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    Chọn Mã
                                </button>
                            )}
                        </div>

                        {paymentMethod === 'cardano' && (
                            <div className="web3-rate-box">
                                <div className="web3-rate-row">
                                    <span>Giá Web3:</span>
                                    <strong>{TADA_PER_SEAT} tADA / ghế</strong>
                                </div>
                                <div className="web3-rate-row">
                                    <span>Ví Eternl:</span>
                                    <strong>{walletAddress ? `${walletAddress.slice(0, 10)}...${walletAddress.slice(-8)}` : 'Chưa kết nối'}</strong>
                                </div>
                                <div className="web3-rate-row">
                                    <span>Số dư:</span>
                                    <strong>{tAdaBalance.toFixed(2)} tADA</strong>
                                </div>
                                <button className="btn-connect-wallet" onClick={() => initCardanoWallet(true)}>
                                    {walletAddress ? 'KẾT NỐI LẠI VÍ' : 'KẾT NỐI VÍ ETERNL'}
                                </button>
                            </div>
                        )}

                        <div className="summary-price-row">
                            <span>Tạm tính:</span>
                            <span>{totalPrice.toLocaleString('vi-VN')} đ</span>
                        </div>

                        {effectiveDiscountAmount > 0 && (
                            <div className="summary-price-row discount" style={{ color: '#e50914', marginTop: '5px' }}>
                                <span>Giảm giá:</span>
                                <span>- {effectiveDiscountAmount.toLocaleString('vi-VN')} đ</span>
                            </div>
                        )}

                        <div className="summary-divider" style={{ marginTop: '10px' }}></div>

                        {paymentMethod === 'cardano' ? (
                            <div className="summary-total web3-total">
                                <span>CẦN THANH TOÁN:</span>
                                <span className="total-price">{tadaTotal} tADA</span>
                            </div>
                        ) : (
                            <div className="summary-total">
                                <span>CẦN THANH TOÁN:</span>
                                <span className="total-price">{finalPrice.toLocaleString('vi-VN')} đ</span>
                            </div>
                        )}

                        {paymentMethod === 'cardano' && (
                            <div className="web3-notice">
                                Thanh toán Web3 dùng mạng Preview với đơn giá cố định {TADA_PER_SEAT} tADA mỗi ghế. Voucher không áp dụng cho giao dịch tADA.
                            </div>
                        )}

                        <div className="summary-actions">
                            <button className="btn-back-outline" onClick={() => navigate(-1)}>QUAY LẠI</button>
                            <button className="btn-continue-checkout" onClick={handleCheckout} disabled={isSubmitting}>
                                {isSubmitting ? 'ĐANG XỬ LÝ...' : 'THANH TOÁN'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {isVoucherModalOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999
                }}>
                    <div style={{
                        backgroundColor: '#fff', width: '400px', borderRadius: '8px', padding: '20px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', maxHeight: '80vh'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '15px' }}>
                            <h3 style={{ margin: 0, color: '#333' }}>Chọn Mã Giảm Giá</h3>
                            <button onClick={() => setIsVoucherModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#888' }}>x</button>
                        </div>

                        <div style={{ overflowY: 'auto', flex: 1, paddingRight: '5px' }}>
                            {availableVouchers.length > 0 ? (
                                availableVouchers.map((v) => {
                                    const minOrder = v.minOrderValue || v.min_order_value || 0;
                                    const discount = v.discountValue || v.discount_value || 0;
                                    const isEligible = totalPrice >= minOrder;

                                    return (
                                        <div key={v.code} style={{
                                            border: '1px solid #eee', borderRadius: '6px', padding: '12px', marginBottom: '10px',
                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                            backgroundColor: isEligible ? '#fafafa' : '#f5f5f5', opacity: isEligible ? 1 : 0.6
                                        }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#e50914', marginBottom: '4px' }}>
                                                    GIẢM {discount.toLocaleString('vi-VN')}đ
                                                </div>
                                                <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                                                    {v.description || `Áp dụng cho đơn từ ${minOrder.toLocaleString('vi-VN')}đ`}
                                                </div>
                                                <div style={{ fontSize: '11px', color: '#999', backgroundColor: '#eee', display: 'inline-block', padding: '2px 6px', borderRadius: '4px' }}>
                                                    Mã: {v.code}
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => handleSelectVoucher(v)}
                                                disabled={!isEligible}
                                                style={{
                                                    marginLeft: '10px', padding: '8px 16px', border: 'none', borderRadius: '4px',
                                                    backgroundColor: isEligible ? '#0056b3' : '#ccc', color: '#fff', cursor: isEligible ? 'pointer' : 'not-allowed',
                                                    fontWeight: 'bold'
                                                }}
                                            >
                                                DÙNG
                                            </button>
                                        </div>
                                    );
                                })
                            ) : (
                                <p style={{ textAlign: 'center', color: '#888', marginTop: '20px' }}>Không có mã giảm giá nào.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CheckoutPage;