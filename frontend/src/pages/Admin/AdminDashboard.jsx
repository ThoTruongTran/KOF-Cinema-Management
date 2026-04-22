import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FaMoneyBillWave, FaTicketAlt, FaUsers, FaChartPie, FaCalendarCheck, FaHistory, FaSyncAlt } from 'react-icons/fa';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [dashboardStats, setDashboardStats] = useState({
        totalRevenue: 0,
        totalTickets: 0,
        totalCustomers: 0,
        occupancyRate: 0,
        dailyData: [],
        monthlyData: [],
        topMoviesData: [],
        recentOrders: []
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState('');
    const [chartViewMode, setChartViewMode] = useState('daily'); // 'daily' hoặc 'monthly'

    const fetchDashboardData = useCallback(async (isManual = false) => {
        if (isManual) setIsRefreshing(true);
        try {
            const token = localStorage.getItem('accessToken');
            const [summaryRes, ticketsRes] = await Promise.all([
                axios.get('http://localhost:8080/api/admin/dashboard/summary', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('http://localhost:8080/api/admin/tickets', { headers: { Authorization: `Bearer ${token}` } })
            ]);

            setDashboardStats({
                totalRevenue: summaryRes.data.totalRevenue || 0,
                totalTickets: summaryRes.data.totalTickets || 0,
                totalCustomers: summaryRes.data.totalCustomers || 0,
                occupancyRate: summaryRes.data.occupancyRate || 0,
                dailyData: summaryRes.data.dailyData || [],
                monthlyData: summaryRes.data.monthlyData || [],
                topMoviesData: summaryRes.data.topMoviesData || [],
                recentOrders: Array.isArray(ticketsRes.data) ? ticketsRes.data.slice(0, 5) : []
            });

            setLastUpdated(new Date().toLocaleTimeString('vi-VN', { hour12: false }));
        } catch (error) {
            console.error("Dashboard Sync Error:", error);
        } finally {
            setIsLoading(false);
            if (isManual) setTimeout(() => setIsRefreshing(false), 600);
        }
    }, []);

    useEffect(() => { fetchDashboardData(); }, [fetchDashboardData]);

    if (isLoading) return <div className="dashboard-loading">Đang tối ưu hóa số liệu hệ thống...</div>;

    const currentTrendData = chartViewMode === 'daily' ? dashboardStats.dailyData : dashboardStats.monthlyData;

    return (
        <div className="dashboard-wrapper fade-in">
            <header className="db-header">
                <div className="header-text">
                    <h1>Hệ Thống Báo Cáo KOF</h1>
                    <p>Theo dõi luồng doanh thu và hiệu suất rạp chiếu.</p>
                </div>
                <div className="header-actions">
                    <div className="update-time">
                        <span className="label">Cập nhật:</span>
                        <span className="time">{lastUpdated}</span>
                    </div>
                    <button className={`btn-refresh ${isRefreshing ? 'spin' : ''}`} onClick={() => fetchDashboardData(true)} disabled={isRefreshing}>
                        <FaSyncAlt /> Làm mới
                    </button>
                </div>
            </header>

            {/* 4 Thẻ Chỉ Số */}
            <section className="stats-grid">
                <div className="stat-card card-revenue">
                    <div className="stat-icon"><FaMoneyBillWave /></div>
                    <div className="stat-info">
                        <span>TỔNG DOANH THU</span>
                        <h2>{dashboardStats.totalRevenue.toLocaleString('vi-VN')} đ</h2>
                    </div>
                </div>
                <div className="stat-card card-tickets">
                    <div className="stat-icon"><FaTicketAlt /></div>
                    <div className="stat-info">
                        <span>VÉ ĐÃ BÁN</span>
                        <h2>{dashboardStats.totalTickets.toLocaleString()}</h2>
                    </div>
                </div>
                <div className="stat-card card-users">
                    <div className="stat-icon"><FaUsers /></div>
                    <div className="stat-info">
                        <span>KHÁCH HÀNG</span>
                        <h2>{dashboardStats.totalCustomers.toLocaleString()}</h2>
                    </div>
                </div>
                <div className="stat-card card-occupancy">
                    <div className="stat-icon"><FaChartPie /></div>
                    <div className="stat-info">
                        <span>TỶ LỆ LẤP ĐẦY</span>
                        <h2>{dashboardStats.occupancyRate}%</h2>
                        <div className="progress-bg">
                            <div className="progress-fill" style={{ width: `${Math.min(dashboardStats.occupancyRate, 100)}%` }}></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Khu vực 2 Biểu Đồ */}
            <section className="charts-grid">
                <div className="chart-box">
                    <div className="chart-header">
                        <h3><FaCalendarCheck /> Doanh Thu Hệ Thống</h3>
                        <div className="toggle-group">
                            <button className={chartViewMode === 'daily' ? 'active' : ''} onClick={() => setChartViewMode('daily')}>7 Ngày</button>
                            <button className={chartViewMode === 'monthly' ? 'active' : ''} onClick={() => setChartViewMode('monthly')}>12 Tháng</button>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={320}>
                        <AreaChart data={currentTrendData}>
                            <defs>
                                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#c84b5e" stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor="#c84b5e" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#888'}} />
                            <YAxis tickFormatter={(v) => `${(v/1000000).toFixed(1)}M`} axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#888'}} />
                            <Tooltip formatter={(v) => [v.toLocaleString('vi-VN') + ' đ', 'Doanh thu']} cursor={{stroke: '#ccc', strokeWidth: 1, strokeDasharray: '5 5'}}/>
                            <Area type="monotone" dataKey="revenue" stroke="#c84b5e" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="chart-box">
                    <div className="chart-header">
                        <h3><FaHistory /> Top Phim Ăn Khách</h3>
                    </div>
                    <ResponsiveContainer width="100%" height={320}>
                        <BarChart data={dashboardStats.topMoviesData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#888'}} />
                            <YAxis tickFormatter={(v) => `${(v/1000000).toFixed(1)}M`} axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#888'}} />
                            <Tooltip cursor={{fill: '#f9f9f9'}} formatter={(v) => [v.toLocaleString('vi-VN') + ' đ', 'Doanh thu']} />
                            <Bar dataKey="revenue" radius={[4, 4, 0, 0]} barSize={35}>
                                {dashboardStats.topMoviesData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === 0 ? '#6b1428' : '#e67e8d'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* Khu vực Hóa Đơn Mới */}
            <section className="recent-orders-section">
                <div className="chart-header">
                    <h3>Hóa Đơn Mới Nhất</h3>
                </div>
                <div className="orders-container">
                    {dashboardStats.recentOrders.length > 0 ? (
                        dashboardStats.recentOrders.map(order => (
                            <div key={order.id} className="order-card">
                                <div className="o-id">#{order.id}</div>
                                <div className="o-details">
                                    <h4>{order.user?.fullName || 'Khách vãng lai'}</h4>
                                    <p>{order.showtime?.movie?.title}</p>
                                </div>
                                <div className={`o-status ${order.status?.toLowerCase()}`}>
                                    {order.status === 'COMPLETED' ? 'Thành công' : 'Đã hủy'}
                                </div>
                                <div className="o-price">{order.totalPrice?.toLocaleString('vi-VN')} đ</div>
                            </div>
                        ))
                    ) : (
                        <p style={{textAlign: 'center', color: '#999', width: '100%'}}>Chưa có giao dịch.</p>
                    )}
                </div>
            </section>
        </div>
    );
};

export default AdminDashboard;