import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { useTheme } from '@/hooks/useTheme';
import HomePage from '@/pages/Home';
import MenuPage from '@/pages/Menu';
import CartPage from '@/pages/Cart';
import CheckoutPage from '@/pages/Checkout';
import OrdersPage from '@/pages/Orders';
import ReservationsPage from '@/pages/Reservations';
import MyReservationsPage from '@/pages/MyReservations';
import EventsPage from '@/pages/Events';
import BlogPage from '@/pages/Blog';
import BlogPostPage from '@/pages/BlogPost';
import ContactPage from '@/pages/Contact';
import Dashboard from '@/pages/Dashboard';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import Signup from '@/pages/Signup';
import Login from '@/pages/Login';
import MyProfile from '@/pages/MyProfile';
import OrderDetailPage from '@/pages/OrderDetail';

function App() {
  useTheme(); // Apply theme side-effects

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="reservations" element={<ReservationsPage />} />
          <Route path="my-reservations" element={<MyReservationsPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="blog" element={<BlogPage />} />
          <Route path="blog/:id" element={<BlogPostPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="signup" element={<Signup />} />
          <Route path="login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="my-profile" element={<MyProfile />} />
          </Route>
          <Route path="*" element={<div className="p-8">404 Not Found</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
