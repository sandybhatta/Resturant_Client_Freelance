import React from 'react';
import { supabase } from '@/lib/supabase';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useCreateReservationMutation, useUpsertProfileMutation } from '@/services/supabaseApi';
import { setProfile } from '@/features/guest/guestSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { Loader2 } from 'lucide-react';
import dayjs from 'dayjs';

const reservationSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().min(10, 'Valid phone number is required'),
  date: z.string().refine((val) => new Date(val) >= new Date(), 'Date must be in the future'),
  time: z.string().min(1, 'Time is required'),
  guests: z.number().min(1, 'At least 1 guest').max(20, 'Max 20 guests'),
});

const ReservationsPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { guestId, profile } = useSelector((state) => state.guest);
    
    const [createReservation, { isLoading }] = useCreateReservationMutation();
    const [upsertProfile] = useUpsertProfileMutation();

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(reservationSchema),
        defaultValues: {
            fullName: profile?.full_name || '',
            email: profile?.email || '',
            phone: profile?.phone || '',
            guests: 2,
            date: dayjs().add(1, 'day').format('YYYY-MM-DD'),
            time: '19:00',
        }
    });

    const onSubmit = async (data) => {
        try {
            // Get current user if logged in
            const { data: { user } } = await supabase.auth.getUser();

            // Upsert Profile
            const profileData = {
                id: user ? user.id : guestId,
                full_name: data.fullName,
                phone: data.phone,
                email: data.email || null,
                updated_at: new Date().toISOString(),
            };
            // Skip DB upsert for guests or upsert to profile? 
            // The original code skipped DB upsert for guests (only dispatching locally). 
            // If logged in, we probably WANT to upsert profile, but let's stick to fixing the reservation RLS first.
            dispatch(setProfile(profileData));

            // Create Reservation
            const reservationData = {
                user_id: user ? user.id : null, 
                full_name: data.fullName,
                email: data.email,
                phone: data.phone,
                reservation_date: data.date,
                reservation_time: data.time,
                guests: data.guests,
                status: 'pending',
            };
            
            const { error } = await createReservation(reservationData);
            if (error) throw error;

            toast.success("Table reserved successfully!");
            navigate('/my-reservations');
        } catch (error) {
            console.error(error);
            toast.error("Failed to reserve table. Please try again.");
        }
    };

  return (
    <div className="container mx-auto px-4 py-8 max-w-xl min-h-screen">
      <Helmet>
        <title>Reservations | Aurora Bistro</title>
      </Helmet>
      
      <div className="text-center mb-8">
          <h1 className="text-4xl font-heading font-bold mb-2">Book a Table</h1>
          <p className="text-muted-foreground">Reserve your spot for an unforgettable dining experience.</p>
      </div>

      <div className="bg-card p-8 rounded-xl border shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" {...register('fullName')} />
                {errors.fullName && <p className="text-destructive text-sm">{errors.fullName.message}</p>}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" {...register('phone')} />
                    {errors.phone && <p className="text-destructive text-sm">{errors.phone.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email (Optional)</Label>
                    <Input id="email" {...register('email')} />
                    {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" type="date" {...register('date')} min={new Date().toISOString().split('T')[0]} />
                    {errors.date && <p className="text-destructive text-sm">{errors.date.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="time">Time</Label>
                    <Input id="time" type="time" {...register('time')} />
                    {errors.time && <p className="text-destructive text-sm">{errors.time.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="guests">Guests</Label>
                    <Input id="guests" type="number" min="1" max="20" {...register('guests', { valueAsNumber: true })} />
                    {errors.guests && <p className="text-destructive text-sm">{errors.guests.message}</p>}
                </div>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Booking...</> : 'Confirm Reservation'}
            </Button>
        </form>
      </div>
      
      <div className="text-center mt-6">
          <Button variant="link" onClick={() => navigate('/my-reservations')}>View My Reservations</Button>
      </div>
    </div>
  );
};

export default ReservationsPage;
