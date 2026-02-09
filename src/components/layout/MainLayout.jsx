import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { toggleCart } from '@/features/cart/cartSlice';
import Header from '../common/Header';
import Footer from '../common/Footer';
import MobileBottomNav from '../common/MobileBottomNav';
import CartDrawer from '../ui/CartDrawer';
import { cn } from '@/lib/utils';

const MainLayout = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const isCartOpen = useSelector((state) => state.cart.isCartOpen);
  const isHomePage = location.pathname === '/';

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300 font-sans">
      <Header />
      <main className={cn("flex-grow", !isHomePage && "pt-24")}> 
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      <CartDrawer isOpen={isCartOpen} onClose={() => dispatch(toggleCart(false))} />
    </div>
  );
};

export default MainLayout;
