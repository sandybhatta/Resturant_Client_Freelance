import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Menu, ShoppingBag, User } from 'lucide-react';
import { useSelector } from 'react-redux';
import { cn } from '@/lib/utils';

const MobileBottomNav = () => {
  const location = useLocation();
  const cartItems = useSelector((state) => state.cart.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Menu, label: 'Menu', path: '/menu' },
    { icon: ShoppingBag, label: 'Cart', path: '/cart', badge: cartCount },
    { icon: User, label: 'Profile', path: '/my-profile' },
  ];

  return (
    <div className="md:hidden fixed bottom-6 left-6 right-6 z-50 bg-background/80 backdrop-blur-2xl border border-white/10 rounded-full shadow-2xl shadow-black/20 h-16 flex items-center justify-between px-6 supports-[backdrop-filter]:bg-background/60">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center justify-center gap-1 min-w-[3.5rem] h-full transition-all duration-300 relative",
              isActive ? "text-primary -translate-y-1" : "text-muted-foreground/60 hover:text-foreground active:scale-95"
            )}
          >
            <div className={cn("relative p-1.5 rounded-full transition-all", isActive && "bg-primary/10")}>
              <Icon className={cn("w-5 h-5", isActive && "fill-current")} />
              {item.badge > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center border border-background shadow-sm">
                  {item.badge}
                </span>
              )}
            </div>
            {isActive && (
                 <span className="text-[9px] font-bold tracking-wide absolute -bottom-1 animate-in fade-in slide-in-from-bottom-2">{item.label}</span>
            )}
          </Link>
        );
      })}
    </div>
  );
};

export default MobileBottomNav;
