import React, { useState, useEffect } from 'react';
import { useGetReservationsQuery } from '@/services/supabaseApi';
import { useSelector } from 'react-redux';
import { supabase } from '@/lib/supabase';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Helmet } from 'react-helmet-async';
import { Calendar, Clock, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const MyReservationsPage = () => {
  const { guestId } = useSelector((state) => state.guest);
  const [viewingId, setViewingId] = useState(guestId);

  useEffect(() => {
    const checkAuth = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setViewingId(user.id);
            }
        } catch (e) {
            console.error("Auth check failed", e);
        }
    };
    checkAuth();
  }, []);

  const { data: reservations, isLoading } = useGetReservationsQuery(viewingId);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl min-h-screen">
      <Helmet>
        <title>My Reservations | Aurora Bistro</title>
      </Helmet>

      <h1 className="text-3xl font-heading font-bold mb-8">My Reservations</h1>

      {isLoading ? (
        <div className="space-y-4">
             {[1, 2].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      ) : reservations && reservations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reservations.map((res) => (
                <div key={res.id} className="bg-card border rounded-xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="font-bold text-lg">{res.full_name}</h3>
                            <Badge variant={res.status === 'confirmed' ? 'default' : 'secondary'}>
                                {res.status.toUpperCase()}
                            </Badge>
                        </div>
                        <div className="space-y-2 text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                <span>{new Date(res.reservation_date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                <span>{res.reservation_time.slice(0, 5)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Users className="w-4 h-4" />
                                <span>{res.guests} Guests</span>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      ) : (
         <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
            <p className="text-xl mb-4">No reservations found.</p>
            <Link to="/reservations">
                <Button>Book a Table</Button>
            </Link>
        </div>
      )}
    </div>
  );
};

export default MyReservationsPage;
