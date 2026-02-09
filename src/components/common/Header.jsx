import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setTheme } from '@/features/theme/themeSlice';
import { toggleCart, selectCartTotalQuantity } from '@/features/cart/cartSlice';
import { ShoppingBag, Sun, Moon, UtensilsCrossed, Menu as MenuIcon, X, User, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useGuestSync } from '@/hooks/useGuestSync';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const ThemeToggle = () => {
  const dispatch = useDispatch();
  const currentTheme = useSelector((state) => state.theme.activeTheme);

  const toggleTheme = () => {
    const themes = ['luxury', 'fastfood', 'cafe', 'midnight', 'elegance', 'minimal'];
    const currentIndex = themes.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    dispatch(setTheme(themes[nextIndex]));
  };

  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full bg-background/20 hover:bg-background/40 backdrop-blur-sm border border-white/10 text-foreground transition-all">
      <UtensilsCrossed className="w-5 h-5" />
      <span className="sr-only">Toggle Theme</span>
    </Button>
  );
};

const Header = () => {
  const dispatch = useDispatch();
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  
  // Sync guest ID on mount
  useGuestSync();

  const cartCount = useSelector(selectCartTotalQuantity);

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 20) setIsScrolled(true);
    else setIsScrolled(false);
  });

  const location = useLocation();
  // const isDashboard = user?.user_metadata?.role === 'admin' || location.pathname.includes('dashboard'); // No longer needed logic

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  useEffect(() => {
    // Auth Check
    supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
    });

    return () => {
        subscription.unsubscribe();
    };
  }, []);

  return (
    <motion.header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b border-transparent",
        isScrolled ? "bg-background/70 backdrop-blur-xl border-border h-16 shadow-lg supports-[backdrop-filter]:bg-background/60" : "bg-transparent h-20 bg-gradient-to-b from-black/50 to-transparent"
      )}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="container mx-auto h-full flex justify-between items-center px-4 md:px-8">
        <Link to="/" className="text-2xl font-heading font-bold tracking-tighter text-primary drop-shadow-md">
          Bangla Bhoj
        </Link>
        
        {/* Desktop Nav */}
        <nav className="hidden md:flex gap-8 items-center font-medium bg-background/10 backdrop-blur-md px-8 py-2 rounded-full border border-white/10 shadow-sm">
          {['Home', 'Menu', 'Reservations', 'Events', 'Blog'].map((item) => (
             <Link 
               key={item} 
               to={item === 'Home' ? '/' : `/${item.toLowerCase()}`} 
               className="hover:text-primary transition-colors relative group text-foreground/90 hover:text-foreground"
             >
               {item}
               <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full"></span>
             </Link>
          ))}
          {user && (
            <>
              <Link to="/orders" className="hover:text-primary transition-colors relative group text-foreground/90 hover:text-foreground">
                Orders
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full"></span>
              </Link>
              <Link to="/my-reservations" className="hover:text-primary transition-colors relative group text-foreground/90 hover:text-foreground">
                My Reservations
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full"></span>
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button onClick={() => dispatch(toggleCart(true))} className="relative p-2 group bg-background/20 hover:bg-background/40 backdrop-blur-sm rounded-full border border-white/10 transition-all">
             <ShoppingBag className="w-5 h-5 group-hover:text-primary transition-colors" />
             {cartCount > 0 && (
               <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center animate-in zoom-in border border-background">
                 {cartCount}
               </span>
             )}
          </button>

          {user ? (
             <Link to="/dashboard">
                 <Button variant="ghost" size="icon" className="rounded-full bg-primary/20 text-primary hover:bg-primary/30 backdrop-blur-sm border border-primary/20">
                     <LayoutDashboard size={18} />
                 </Button>
             </Link>
          ) : (
             <div className="hidden md:flex gap-2">
                 <Link to="/login">
                     <Button variant="ghost" size="sm" className="bg-background/20 hover:bg-background/40 backdrop-blur-sm border border-white/10">Log In</Button>
                 </Link>
                 <Link to="/signup">
                     <Button size="sm" className="shadow-lg shadow-primary/20">Sign Up</Button>
                 </Link>
             </div>
          )}
          
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 bg-background/20 hover:bg-background/40 backdrop-blur-sm rounded-full border border-white/10" 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: '100vh' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden fixed inset-0 top-16 bg-background/95 backdrop-blur-xl z-40 flex flex-col p-6 overflow-y-auto"
        >
            <nav className="flex flex-col gap-6 mt-4">
                {['Home', 'Menu', 'Reservations', 'Events', 'Blog', 'Contact'].map((item) => (
                    <Link 
                        key={item} 
                        to={item === 'Home' ? '/' : `/${item.toLowerCase()}`}
                        className="text-2xl font-bold p-2 hover:text-primary transition-colors border-b border-white/5"
                        onClick={() => setIsMobileMenuOpen(false)}
                    >
                        {item}
                    </Link>
                ))}
                {user && (
                    <>
                        <Link to="/orders" className="text-2xl font-bold p-2 hover:text-primary transition-colors border-b border-white/5" onClick={() => setIsMobileMenuOpen(false)}>
                            Orders
                        </Link>
                        <Link to="/my-reservations" className="text-2xl font-bold p-2 hover:text-primary transition-colors border-b border-white/5" onClick={() => setIsMobileMenuOpen(false)}>
                            My Reservations
                        </Link>
                    </>
                )}
            </nav>
            
            <div className="mt-auto mb-20 flex flex-col gap-4">
                {!user && (
                     <div className="flex flex-col gap-3">
                         <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                             <Button className="w-full py-6 text-lg" variant="outline">Log In</Button>
                         </Link>
                         <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)}>
                             <Button className="w-full py-6 text-lg">Sign Up</Button>
                         </Link>
                     </div>
                )}
            </div>
        </motion.div>
      )}
    </motion.header>
  );
};

export default Header;
