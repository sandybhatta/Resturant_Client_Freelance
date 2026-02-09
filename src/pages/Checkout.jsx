import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useCreateOrderMutation, useCreateOrderItemsMutation, useUpsertProfileMutation, useValidateCouponMutation } from '@/services/supabaseApi';
import { clearCart, selectCartItems, selectCartTotalPrice, selectCartSubtotal, applyCoupon } from '@/features/cart/cartSlice';
import { setProfile } from '@/features/guest/guestSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { Loader2, TicketPercent, X } from 'lucide-react';
import { useGuestSync } from '@/hooks/useGuestSync';
import { createClient } from '@supabase/supabase-js';
import { cn } from '@/lib/utils';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const checkoutSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  deliveryType: z.enum(['pickup', 'delivery', 'dine-in']),
  address: z.string().optional(),
  tableNumber: z.string().optional(),
  paymentMethod: z.enum(['cash', 'card']),
}).refine((data) => {
    if (data.deliveryType === 'delivery' && !data.address) {
        return false;
    }
    return true;
}, {
    message: "Address is required for delivery",
    path: ["address"],
}).refine((data) => {
    if (data.deliveryType === 'dine-in' && !data.tableNumber) {
        return false;
    }
    return true;
}, {
    message: "Table number is required for dine-in",
    path: ["tableNumber"],
});

const CheckoutPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const cartItems = useSelector(selectCartItems);
    const subtotal = useSelector(selectCartSubtotal);
    const totalAmount = useSelector(selectCartTotalPrice);
    const { discountAmount, couponCode } = useSelector((state) => state.cart);
    const { guestId, profile } = useSelector((state) => state.guest);
    const [user, setUser] = useState(null);
    const [couponInput, setCouponInput] = useState('');
    
    const [createOrder, { isLoading: isOrderLoading }] = useCreateOrderMutation();
    const [createOrderItems, { isLoading: isItemsLoading }] = useCreateOrderItemsMutation();
    const [upsertProfile] = useUpsertProfileMutation();
    const [validateCoupon, { isLoading: isValidatingCoupon }] = useValidateCouponMutation();

    useGuestSync();

    const form = useForm({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            name: profile?.full_name || '',
            phone: profile?.phone || '',
            deliveryType: 'dine-in',
            address: profile?.address || '',
            tableNumber: '',
            paymentMethod: 'cash'
        }
    });

    const { register, handleSubmit, watch, formState: { errors } } = form;

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                // Fetch profile to autofill
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single();
                
                if (profile) {
                    form.reset({
                        ...form.getValues(),
                        name: profile.full_name || '',
                        phone: profile.phone || '',
                        address: profile.address || '',
                    });
                }
            }
        };
        checkAuth();
    }, [form]);

    const deliveryType = watch('deliveryType');

    const handleApplyCoupon = async () => {
        if (!couponInput.trim()) return;

        try {
            console.log("Validating coupon:", couponInput);
            const { data: coupon, error } = await validateCoupon(couponInput);
            console.log("Coupon API response:", coupon, "Error:", error);
            
            if (error || !coupon) {
                toast.error(error?.data || "Invalid coupon code");
                return;
            }

            // Check minimum order value
            console.log("Subtotal:", subtotal, "Min Order:", coupon.min_order_value);
            if (coupon.min_order_value && subtotal < coupon.min_order_value) {
                toast.error(`Minimum order value of $${coupon.min_order_value} required`);
                return;
            }

            let discount = 0;
            // Handle different column names from user feedback
            // User has: discount_percentage, max_discount
            let discountValue = parseFloat(coupon.discount_value || coupon.value || coupon.amount || coupon.discount_percentage);
            let discountType = (coupon.discount_type || coupon.type)?.toLowerCase();

            // Infer type if missing but percentage is present
            if (!discountType && coupon.discount_percentage) {
                discountType = 'percentage';
            }

            if (isNaN(discountValue)) {
                toast.error("Invalid coupon configuration");
                return;
            }

            if (discountType === 'percentage') {
                discount = (subtotal * discountValue) / 100;
                const maxDiscount = parseFloat(coupon.max_discount || coupon.max_amount);
                if (maxDiscount && discount > maxDiscount) {
                    discount = maxDiscount;
                }
            } else {
                discount = discountValue;
            }

            dispatch(applyCoupon({ code: coupon.code, discount }));
            setCouponInput('');
            toast.success(`Coupon applied! Saved $${discount.toFixed(2)}`);
        } catch (err) {
            console.error("Coupon error:", err);
            toast.error("Failed to apply coupon");
        }
    };

    const handleRemoveCoupon = () => {
        dispatch(applyCoupon({ code: null, discount: 0 }));
    };

    const onSubmit = async (data) => {
        if (cartItems.length === 0) {
            toast.error("Your cart is empty");
            return;
        }

        try {
            // If user is logged in, use allowed user.id. If not, use NULL (Guest).
            // Do NOT use guestId for user_id.
            const userIdToUse = user ? user.id : null;

            // Construct Admin Notes to check for missing columns
            let notesParts = [];
            if (data.deliveryType === 'dine-in') {
                notesParts.push(`Table: ${data.tableNumber}`);
            }
            notesParts.push(`Payment: ${data.paymentMethod} (Pending)`);
            if (guestId) {
                notesParts.push(`GuestID: ${guestId}`);
            }
            const adminNotes = notesParts.join(' | ');

            const orderData = {
                user_id: userIdToUse, 
                // guest_id removed (missing column)
                customer_name: data.name,
                phone: data.phone,
                delivery_type: data.deliveryType,
                address: data.deliveryType === 'delivery' ? data.address : null, 
                // table_number, payment_method, payment_status removed (missing columns) mapped to admin_notes
                admin_notes: adminNotes,
                total_amount: totalAmount,
                discount_amount: discountAmount,
                coupon_code: couponCode,
                status: 'pending'
            };
            
            const { data: order, error: orderError } = await createOrder(orderData);
            if (orderError) throw orderError;

            // 3. Create Order Items
            const orderItemsData = cartItems.map(item => ({
                order_id: order.id,
                menu_item_id: item.id,
                quantity: item.quantity,
                price: item.price
            }));

            const { error: itemsError } = await createOrderItems(orderItemsData);
            if (itemsError) throw itemsError;

            // 4. Success
            dispatch(clearCart());
            toast.success("Order placed successfully!");
            navigate(`/orders`); // Or specific order page /orders/${order.id}
        } catch (error) {
            console.error(error);
            toast.error("Failed to place order. Please try again.");
        }
    };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl min-h-screen">
        <Helmet>
            <title>Checkout | Aurora Bistro</title>
        </Helmet>
      
        <h1 className="text-3xl font-heading font-bold mb-8 text-center">Checkout</h1>

        <div className="bg-card p-6 rounded-xl border shadow-sm">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-4">
                    <h3 className="font-bold text-xl border-b pb-2">Contact Info</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" {...register('name')} placeholder="John Doe" />
                            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input id="phone" {...register('phone')} placeholder="+1 234 567 890" />
                            {errors.phone && <p className="text-destructive text-sm">{errors.phone.message}</p>}
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="font-bold text-xl border-b pb-2">Delivery Method</h3>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <label className={cn(
                            "flex items-center gap-2 border p-3 rounded-md cursor-pointer hover:bg-muted/50 w-full transition-colors",
                            deliveryType === 'delivery' && "border-primary bg-primary/5"
                        )}>
                            <input type="radio" value="delivery" className="accent-primary" {...register('deliveryType')} />
                            <span>Delivery</span>
                        </label>
                        <label className={cn(
                            "flex items-center gap-2 border p-3 rounded-md cursor-pointer hover:bg-muted/50 w-full transition-colors",
                            deliveryType === 'pickup' && "border-primary bg-primary/5"
                        )}>
                            <input type="radio" value="pickup" className="accent-primary" {...register('deliveryType')} />
                            <span>Pickup</span>
                        </label>
                        <label className={cn(
                            "flex items-center gap-2 border p-3 rounded-md cursor-pointer hover:bg-muted/50 w-full transition-colors",
                            deliveryType === 'dine-in' && "border-primary bg-primary/5"
                        )}>
                            <input type="radio" value="dine-in" className="accent-primary" {...register('deliveryType')} />
                            <span>Dine-In</span>
                        </label>
                    </div>

                    {deliveryType === 'delivery' && (
                        <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                            <Label htmlFor="address">Delivery Address</Label>
                            <Textarea id="address" {...register('address')} placeholder="Enter full address..." />
                            {errors.address && <p className="text-destructive text-sm">{errors.address.message}</p>}
                        </div>
                    )}
                    
                    {deliveryType === 'dine-in' && (
                        <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                             <Label htmlFor="tableNumber">Table Number</Label>
                             <Input id="tableNumber" {...register('tableNumber')} placeholder="e.g., 12" />
                             {errors.tableNumber && <p className="text-destructive text-sm">{errors.tableNumber.message}</p>}
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                     <h3 className="font-bold text-xl border-b pb-2">Payment Method</h3>
                     <div className="flex gap-4">
                        <label className="flex items-center gap-2 border p-3 rounded-md cursor-pointer hover:bg-muted/50 w-full">
                            <input type="radio" value="cash" className="accent-primary" {...register('paymentMethod')} />
                            <span>Cash</span>
                        </label>
                         <label className="flex items-center gap-2 border p-3 rounded-md cursor-pointer hover:bg-muted/50 w-full">
                            <input type="radio" value="card" className="accent-primary" {...register('paymentMethod')} />
                            <span>Card (In Person)</span>
                        </label>
                     </div>
                </div>

                <div className="space-y-4 pt-4 border-t">
                     {/* Coupon Section */}
                     <div className="space-y-2">
                        <Label>Coupon Code</Label>
                        <div className="flex gap-2">
                            <Input 
                                placeholder="Enter code" 
                                value={couponInput}
                                onChange={(e) => setCouponInput(e.target.value)}
                                disabled={!!couponCode}
                            />
                            <Button 
                                type="button" 
                                variant="outline"
                                onClick={handleApplyCoupon}
                                disabled={!!couponCode || isValidatingCoupon || !couponInput}
                            >
                                {isValidatingCoupon ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                            </Button>
                        </div>
                        {couponCode && (
                            <div className="flex justify-between items-center text-sm bg-green-500/10 text-green-600 px-3 py-2 rounded-md border border-green-500/20">
                                <div className="flex items-center gap-2">
                                    <TicketPercent className="h-4 w-4" />
                                    <span>Applied: <b>{couponCode}</b></span>
                                </div>
                                <button type="button" onClick={handleRemoveCoupon} className="hover:text-green-800">
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="space-y-1">
                        <div className="flex justify-between text-muted-foreground">
                            <span>Subtotal</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        {discountAmount > 0 && (
                             <div className="flex justify-between text-green-600 font-medium">
                                <span>Discount</span>
                                <span>-${discountAmount.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-xl font-bold pt-2 border-t">
                            <span>Total to Pay</span>
                            <span>${totalAmount.toFixed(2)}</span>
                        </div>
                    </div>

                    <Button type="submit" size="lg" className="w-full" disabled={isOrderLoading || isItemsLoading}>
                        {isOrderLoading || isItemsLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</> : 'Place Order'}
                    </Button>
                </div>
            </form>
        </div>
    </div>
  );
};

export default CheckoutPage;
