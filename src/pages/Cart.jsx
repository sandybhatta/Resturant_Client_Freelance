import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { removeFromCart, updateQuantity, selectCartItems, selectCartSubtotal, selectCartTotalPrice } from '@/features/cart/cartSlice';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const total = useSelector(selectCartTotalPrice);
  const { couponCode, discountAmount } = useSelector((state) => state.cart);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl min-h-screen">
      <Helmet>
        <title>Cart | Aurora Bistro</title>
      </Helmet>
      
      <h1 className="text-3xl font-heading font-bold mb-8">Your Cart</h1>

      {items.length === 0 ? (
        <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
            <p className="text-xl mb-4">Your cart is empty.</p>
            <Link to="/menu">
                <Button>Browse Menu</Button>
            </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
                {items.map((item) => (
                    <div key={item.id} className="flex gap-4 p-4 bg-card rounded-lg border shadow-sm">
                        {item.image_url && (
                             <img src={item.image_url} alt={item.name} className="w-24 h-24 object-cover rounded-md bg-muted" crossOrigin="anonymous" />
                        )}
                        <div className="flex-1 flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                                <h3 className="font-bold text-lg">{item.name}</h3>
                                <span className="font-bold text-lg">${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-1">{item.description}</p>
                            
                            <div className="flex items-center justify-between mt-4">
                                <div className="flex items-center gap-3 bg-muted/50 rounded-full p-1">
                                    <button 
                                        className="p-1 hover:bg-white rounded-full transition-colors"
                                        onClick={() => dispatch(updateQuantity({ id: item.id, quantity: Math.max(0, item.quantity - 1) }))}
                                        disabled={item.quantity <= 1}
                                    >
                                        <Minus className="w-4 h-4" />
                                    </button>
                                    <span className="font-medium w-6 text-center">{item.quantity}</span>
                                    <button 
                                        className="p-1 hover:bg-white rounded-full transition-colors"
                                        onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>
                                <button 
                                    className="text-destructive hover:bg-destructive/10 p-2 rounded-md flex items-center gap-2 text-sm font-medium"
                                    onClick={() => dispatch(removeFromCart(item.id))}
                                >
                                    <Trash2 className="w-4 h-4" /> Remove
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="space-y-6">
                <div className="bg-card p-6 rounded-xl border shadow-sm">
                    <h3 className="font-bold text-xl mb-4">Order Summary</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between text-muted-foreground">
                            <span>Subtotal</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        {discountAmount > 0 && (
                            <div className="flex justify-between text-green-600">
                                <span>Discount ({couponCode})</span>
                                <span>-${discountAmount.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="border-t pt-2 mt-2 flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                    </div>
                    
                    <Button className="w-full mt-6" size="lg" onClick={() => navigate('/checkout')}>
                        Proceed to Checkout <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
