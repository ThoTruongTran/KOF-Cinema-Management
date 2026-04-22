import { useState, useEffect } from 'react'; 
import { BrowserRouter, Routes, Route, useLocation, Navigate, Outlet } from 'react-router-dom';
import Footer from './components/FooterSection/Footer';
import NavMenu from './components/NavSection/Nav';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import './App.css';
import HomePage from './pages/Home/HomePage';
import TicketDetail from './pages/TicketDetailPage/TicketDetailPage';
import UserProfile from './pages/UserProfilePage/UserProfile';
import OAuth2Redirect from './pages/Auth/OAuth2Redirect';
import PromotionSection from './components/PromotionSection/PromotionSection';
import MovieDetailPage from './pages/MovieDetailPage/MovieDetailPage';
import SeatSelectionPage from './pages/SeatSelectionPage/SeatSelectionPage';
import ShowtimesPage from './pages/ShowtimesPage/ShowtimesPage';
import CheckoutPage from './pages/CheckoutPage/CheckoutPage';

// IMPORT ADMIN COMPONENTS
import AdminLayout from './pages/Admin/AdminLayout';
import ManageMovies from './pages/Admin/ManageMovies';
import ManageRooms from './pages/Admin/ManageRooms';
import ManageShowtimes from './pages/Admin/ManageShowtimes';
import ManageTickets from './pages/Admin/ManageTickets';
import AdminDashboard from './pages/Admin/AdminDashboard';

const ClientLayout = () => {
  return (
    <>
      <NavMenu />
      <Outlet /> 
      <Footer />
    </>
  );
};

const TitleUpdater = () => {
  const location = useLocation();

  useEffect(() => {
    const routeTitles = {
      // Client
      '/': 'Trang Chủ | KOF Cinema',  
      '/homepage': 'Trang Chủ | KOF Cinema',
      '/showtimes': 'Lịch Chiếu | KOF Cinema',
      '/ticket-pricing': 'Giá Vé | KOF Cinema',
      '/promotions': 'Khuyến Mại | KOF Cinema',
      '/login': 'Đăng Nhập | KOF Cinema',
      '/register': 'Đăng Ký | KOF Cinema',
      '/users': 'Thông Tin Tài Khoản | KOF Cinema',
      '/seat-selection': 'Chọn Ghế | KOF Cinema',
      '/checkout': 'Thanh Toán | KOF Cinema',
      
      // Admin
      '/admin': 'Quản Trị Hệ Thống | KOF ADMIN',
      '/admin/dashboard': 'Thống Kê | KOF ADMIN',
      '/admin/movies': 'Quản Lý Phim | KOF ADMIN',
      '/admin/rooms': 'Quản Lý Phòng Chiếu | KOF ADMIN',
      '/admin/showtimes': 'Quản Lý Suất Chiếu | KOF ADMIN',
      // 👇 THÊM: Title cho trang vé
      '/admin/tickets': 'Quản Lý Hoá Đơn | KOF ADMIN',
    };

    let currentTitle = routeTitles[location.pathname];

    if (!currentTitle) {
      if (location.pathname.startsWith('/movies/')) {
        currentTitle = 'Chi Tiết Phim | KOF Cinema';
      } else if (location.pathname.startsWith('/admin')) {
        currentTitle = 'Quản Trị Hệ Thống | KOF ADMIN';
      } else {
        currentTitle = 'KOF Cinema'; 
      }
    }

    document.title = currentTitle;
    
  }, [location]);

  return null;
};

function App() {
  return (
    <BrowserRouter>
      <TitleUpdater />
        
      <Routes>
        {/* THẾ GIỚI KHÁCH HÀNG */}
        <Route element={<ClientLayout />}>
          <Route path="/" element={<Navigate to="/homepage" replace />} />
          <Route path="/homepage" element={<HomePage />} />
          <Route path="/movies/:id" element={<MovieDetailPage />} />
          <Route path="/showtimes" element={<ShowtimesPage />} />
          <Route path="/promotions" element={<PromotionSection />} />
          <Route path="/ticket-pricing" element={<TicketDetail />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path='/users' element={<UserProfile />} />
          <Route path="/seat-selection" element={<SeatSelectionPage />} />
          <Route path="/oauth2/redirect" element={<OAuth2Redirect />} />
          <Route path="/checkout" element={<CheckoutPage />} />
        </Route>

        {/* THẾ GIỚI ADMIN */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="movies" element={<ManageMovies />} />
          <Route path="rooms" element={<ManageRooms />} />
          <Route path="showtimes" element={<ManageShowtimes />} />
          <Route path="tickets" element={<ManageTickets />} />
        </Route>

        <Route path="*" element={<h1 style={{textAlign: 'center', marginTop: '100px', color: '#e50914'}}>404 - Không tìm thấy trang!</h1>} />
      </Routes>

    </BrowserRouter>
  );
}

export default App;