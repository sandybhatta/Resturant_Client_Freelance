import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Helmet } from 'react-helmet-async';
import { Clock, CheckCircle, Truck, Package, ChefHat, XCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const OrdersPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    let subscription;

    const fetchOrders = async () => {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        
        if (authError || !user) {
           navigate('/login');
           return;
        }
        setUser(user);

        // 1. Fetch Initial Orders
        const { data, error } = await supabase
            .from('orders')
            .select('*, order_items(*, menu_items(name, image_url))')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (error) throw error;
        setOrders(data || []);

        // 2. Set up Real-time Subscription
        subscription = supabase
          .channel('public:orders')
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'orders',
              filter: `user_id=eq.${user.id}`,
            },
            (payload) => {
              // Update local state when an order changes
              setOrders((currentOrders) => 
                currentOrders.map((order) => 
                  order.id === payload.new.id ? { ...order, ...payload.new } : order
                )
              );
              toast.info(`Order #${payload.new.id.slice(0,8)} status updated: ${payload.new.status}`);
            }
          )
          .subscribe();

      } catch (error) {
        console.error("Error fetching orders:", error);
        toast.error("Failed to load orders");
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();

    return () => {
      if (subscription) {
        supabase.removeChannel(subscription);
      }
    };
  }, [navigate]);

  const getStatusIcon = (status) => {
      switch(status) {
          case 'pending': return <Clock className="w-5 h-5 text-orange-500" />;
          case 'preparing': return <ChefHat className="w-5 h-5 text-blue-500" />;
          case 'ready': return <Package className="w-5 h-5 text-purple-500" />;
          case 'delivered': return <CheckCircle className="w-5 h-5 text-green-500" />;
          case 'cancelled': return <XCircle className="w-5 h-5 text-red-500" />;
          default: return <Clock className="w-5 h-5" />;
      }
  };

  const getStatusColor = (status) => {
      switch(status) {
          case 'pending': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
          case 'preparing': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
          case 'ready': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
          case 'delivered': return 'bg-green-500/10 text-green-500 border-green-500/20';
          case 'cancelled': return 'bg-red-500/10 text-red-500 border-red-500/20';
          default: return 'secondary';
      }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl min-h-screen">
      <Helmet>
        <title>My Orders | Aurora Bistro</title>
      </Helmet>

      <h1 className="text-3xl font-heading font-bold mb-8">Order History</h1>

      {isLoading ? (
        <div className="space-y-4">
             {[1, 2].map(i => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}
        </div>
      ) : orders && orders.length > 0 ? (
        <div className="space-y-6">
            {orders.map((order) => (
                <div key={order.id} className="bg-card border rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
                    <div className="p-4 bg-muted/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b">
                        <div>
                            <p className="text-sm text-muted-foreground flex items-center gap-2">
                                Order <span className="font-mono font-bold text-foreground">#{order.id.slice(0, 8)}</span>
                            </p>
                            <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleString()}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            {getStatusIcon(order.status)}
                            <Badge className={getStatusColor(order.status)} variant="outline">
                                {order.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                        </div>
                    </div>
                    <div className="p-4">
                        <ul className="space-y-3 mb-4">
                            {order.order_items?.map((item) => (
                                <li key={item.id} className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-muted-foreground w-6">{item.quantity}x</span>
                                        <span>{item.menu_items?.name || 'Unknown Item'}</span>
                                    </div>
                                    <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="flex justify-between items-center border-t pt-4 mb-3">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Truck className="w-4 h-4" />
                                <span className="capitalize">{order.delivery_type || 'Dine-in'}</span>
                            </div>
                        </div>
                        <div className="flex justify-between items-center border-t pt-4">
                            <span className="font-bold">Total Amount</span>
                            <div className="flex items-center gap-4">
                                <span className="font-bold text-primary text-xl">${order.total_amount.toFixed(2)}</span>
                                <Link to={`/orders/${order.id}`}>
                                    <Button variant="outline" size="sm">View Details</Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      ) : (
         <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed border-muted-foreground/20">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold mb-2">No orders found</h3>
            <p className="text-muted-foreground mb-6">Looks like you haven't placed any orders yet.</p>
            <Link to="/menu">
                <Button size="lg">Browse Menu</Button>
            </Link>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
