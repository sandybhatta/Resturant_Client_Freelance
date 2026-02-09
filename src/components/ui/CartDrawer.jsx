import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { removeFromCart, updateQuantity, selectCartItems, selectCartTotalPrice } from '@/features/cart/cartSlice';
import { Button } from '@/components/ui/button';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const CartDrawer = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotalPrice);

  // Close on Escape
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="fixed inset-y-0 right-0 z-50 w-full sm:w-[400px] bg-background border-l shadow-xl flex flex-col"
          >
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-heading font-bold text-xl flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" /> Your Cart
              </h2>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-4">
                    <ShoppingBag className="w-16 h-16 opacity-20" />
                    <p>Your cart is empty.</p>
                    <Button variant="outline" onClick={onClose}>Start Ordering</Button>
                </div>
              ) : (
                items.map((item) => (
                    <div key={item.id} className="flex gap-4 p-3 bg-card rounded-lg border">
                        {item.image_url && (
                             <img src={item.image_url} alt={item.name} className="w-20 h-20 object-cover rounded-md bg-muted" crossOrigin="anonymous" />
                        )}
                        <div className="flex-1 flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                                <h4 className="font-medium line-clamp-1">{item.name}</h4>
                                <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                                <div className="flex items-center gap-2 bg-muted/50 rounded-full p-1">
                                    <button 
                                        className="p-1 hover:bg-white rounded-full transition-colors"
                                        onClick={() => dispatch(updateQuantity({ id: item.id, quantity: Math.max(0, item.quantity - 1) }))}
                                        disabled={item.quantity <= 1}
                                    >
                                        <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="text-xs font-medium w-4 text-center">{item.quantity}</span>
                                    <button 
                                        className="p-1 hover:bg-white rounded-full transition-colors"
                                        onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                                    >
                                        <Plus className="w-3 h-3" />
                                    </button>
                                </div>
                                <button 
                                    className="text-destructive hover:bg-destructive/10 p-1 rounded-md"
                                    onClick={() => dispatch(removeFromCart(item.id))}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))
              )}
            </div>

            {items.length > 0 && (
                <div className="p-4 border-t bg-muted/30 space-y-4">
                    <div className="flex justify-between items-center text-lg font-bold">
                        <span>Total</span>
                        <span>${total.toFixed(2)}</span>
                    </div>
                    <Button className="w-full" size="lg" onClick={() => { onClose(); navigate('/checkout'); }}>
                        Proceed to Checkout
                    </Button>
                </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
