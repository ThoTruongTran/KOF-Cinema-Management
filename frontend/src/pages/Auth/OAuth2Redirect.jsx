import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

const OAuth2Redirect = () => {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const token = params.get('token');

        if (token) {
            localStorage.setItem('accessToken', token);

            axios.get('http://localhost:8080/api/v1/users/profile', {
                headers: { Authorization: `Bearer ${token}` }
            }).then(response => {
                const user = response.data.data;
                localStorage.setItem('user', JSON.stringify(user));
                
                // Xử lý xong đá thẳng về trang chủ cực mượt
                window.location.href = '/homepage';
            }).catch(error => {
                console.error("Lỗi lấy thông tin sau khi Google Login", error);
                navigate('/login');
            });
        } else {
            navigate('/login');
        }
    }, [location, navigate]);

    // Bí quyết ở đây: Trả về null thì React sẽ không vẽ ra bất kỳ thứ gì trên màn hình
    return null; 
};

export default OAuth2Redirect;