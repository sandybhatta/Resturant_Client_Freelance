import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useGetOrderByIdQuery } from '@/services/supabaseApi';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Helmet } from 'react-helmet-async';
import { 
  ArrowLeft, Clock, MapPin, Phone, User, 
  ChefHat, Package, CheckCircle, XCircle, Truck,
  ShoppingBag, CreditCard
} from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/lib/supabase';

const OrderDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: initialOrder, isLoading, error, refetch } = useGetOrderByIdQuery(id);
    const [order, setOrder] = useState(null);

    useEffect(() => {
        if (initialOrder) {
            setOrder(initialOrder);
        }
    }, [initialOrder]);

    // Real-time subscription for status updates
    useEffect(() => {
        if (!id) return;

        const subscription = supabase
            .channel(`order_detail_${id}`)
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'orders',
                    filter: `id=eq.${id}`,
                },
                (payload) => {
                    console.log('Real-time update received:', payload.new);
                    setOrder(prev => prev ? { ...prev, ...payload.new } : payload.new);
                }
            )
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, [id]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
            case 'preparing': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
            case 'ready': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            case 'delivered': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'cancelled': return 'bg-red-500/10 text-red-500 border-red-500/20';
            default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'pending': return <Clock className="w-5 h-5" />;
            case 'preparing': return <ChefHat className="w-5 h-5" />;
            case 'ready': return <Package className="w-5 h-5" />;
            case 'delivered': return <CheckCircle className="w-5 h-5" />;
            case 'cancelled': return <XCircle className="w-5 h-5" />;
            default: return <Clock className="w-5 h-5" />;
        }
    };

    if (isLoading) {
        return (
            <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    if (error || (!order && !isLoading)) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <h2 className="text-2xl font-bold mb-4">Order Not Found</h2>
                <p className="text-muted-foreground mb-8">We couldn't find the order you're looking for.</p>
                <Button onClick={() => navigate('/orders')}>Back to Orders</Button>
            </div>
        );
    }

    const steps = [
        { status: 'pending', label: 'Pending', icon: Clock },
        { status: 'preparing', label: 'Preparing', icon: ChefHat },
        { status: 'ready', label: 'Ready', icon: Package },
        { status: 'delivered', label: 'Delivered', icon: CheckCircle },
    ];

    const currentStepIndex = steps.findIndex(s => s.status === order.status);

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl min-h-screen">
            <Helmet>
                <title>Order Detail #{id.slice(0, 8)} | Aurora Bistro</title>
            </Helmet>

            <Button 
                variant="ghost" 
                onClick={() => navigate('/orders')}
                className="mb-6"
            >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Orders
            </Button>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="md:col-span-2 space-y-8">
                    {/* Header Info */}
                    <div className="bg-card p-6 rounded-xl border shadow-sm space-y-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <h1 className="text-2xl font-bold flex items-center gap-2">
                                    Order <span className="font-mono text-primary">#{order.id.slice(0, 8)}</span>
                                </h1>
                                <p className="text-muted-foreground text-sm">
                                    Placed on {format(new Date(order.created_at), 'PPPp')}
                                </p>
                            </div>
                            <Badge className={getStatusColor(order.status)} variant="outline">
                                <span className="flex items-center gap-1">
                                    {getStatusIcon(order.status)}
                                    {order.status.toUpperCase()}
                                </span>
                            </Badge>
                        </div>

                        {/* Status Progress */}
                        {order.status !== 'cancelled' && (
                            <div className="pt-6 relative">
                                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-muted -translate-y-[22px] z-0" />
                                <div className="flex justify-between items-center relative z-10 text-center">
                                    {steps.map((step, index) => {
                                        const Icon = step.icon;
                                        const isCompleted = index <= currentStepIndex;
                                        const isCurrent = index === currentStepIndex;
                                        
                                        return (
                                            <div key={step.status} className="flex flex-col items-center gap-2">
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all border-2 ${
                                                    isCompleted 
                                                        ? 'bg-primary border-primary text-black' 
                                                        : 'bg-background border-muted text-muted-foreground'
                                                } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}>
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                                                    isCompleted ? 'text-foreground' : 'text-muted-foreground'
                                                }`}>
                                                    {step.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                        
                        {order.status === 'cancelled' && (
                            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-3 text-destructive">
                                <XCircle className="w-5 h-5" />
                                <span className="font-medium">This order was cancelled.</span>
                            </div>
                        )}
                    </div>

                    {/* Order Items */}
                    <div className="bg-card p-6 rounded-xl border shadow-sm">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                            <ShoppingBag className="w-5 h-5 text-primary" />
                            Order Items
                        </h3>
                        <div className="space-y-4">
                            {order.order_items?.map((item) => (
                                <div key={item.id} className="flex gap-4 p-3 rounded-lg bg-muted/30">
                                    {item.menu_items?.image_url ? (
                                        <img 
                                            src={item.menu_items.image_url} 
                                            alt={item.menu_items.name}
                                            className="w-16 h-16 object-cover rounded-md"
                                            crossOrigin="anonymous"
                                        />
                                    ) : (
                                        <div className="w-16 h-16 bg-muted rounded-md flex items-center justify-center">
                                            <ShoppingBag className="w-6 h-6 text-muted-foreground" />
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <h4 className="font-bold">{item.menu_items?.name || 'Unknown Item'}</h4>
                                        <p className="text-sm text-muted-foreground line-clamp-1">{item.menu_items?.description}</p>
                                        <div className="flex justify-between items-center mt-2">
                                            <span className="text-sm">Qty: <span className="font-bold">{item.quantity}</span></span>
                                            <span className="font-bold text-primary">${(item.price * item.quantity).toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar Details */}
                <div className="space-y-6">
                    {/* Summary */}
                    <div className="bg-card p-6 rounded-xl border shadow-sm space-y-4">
                        <h3 className="text-lg font-bold border-b pb-2">Order Summary</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span>${order.total_amount.toFixed(2)}</span>
                            </div>
                            {order.discount_amount > 0 && (
                                <div className="flex justify-between text-green-500">
                                    <span>Discount</span>
                                    <span>-${order.discount_amount.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="flex justify-between pt-2 border-t font-bold text-lg">
                                <span>Total</span>
                                <span className="text-primary">${(order.total_amount - (order.discount_amount || 0)).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Customer & Delivery */}
                    <div className="bg-card p-6 rounded-xl border shadow-sm space-y-6">
                        <div className="space-y-3">
                            <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Customer Details</h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2">
                                    <User className="w-4 h-4 text-primary" />
                                    <span>{order.customer_name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Phone className="w-4 h-4 text-primary" />
                                    <span>{order.phone}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Delivery Info</h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2">
                                    <Truck className="w-4 h-4 text-primary" />
                                    <span className="capitalize">{order.delivery_type}</span>
                                </div>
                                {order.delivery_type === 'delivery' && (
                                    <div className="flex items-start gap-2">
                                        <MapPin className="w-4 h-4 text-primary mt-0.5" />
                                        <span>{order.address}</span>
                                    </div>
                                )}
                                {order.admin_notes?.includes('Table:') && (
                                    <div className="flex items-center gap-2">
                                        <ShoppingBag className="w-4 h-4 text-primary" />
                                        <span>{order.admin_notes.split('|')[0].trim()}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Payment</h4>
                            <div className="flex items-center gap-2 text-sm capitalize">
                                <CreditCard className="w-4 h-4 text-primary" />
                                <span>{order.admin_notes?.includes('Payment:') ? order.admin_notes.split('Payment:')[1].split('(')[0].trim() : 'N/A'}</span>
                            </div>
                        </div>
                    </div>

                    <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => window.print()}
                    >
                        Print Receipt
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailPage;
