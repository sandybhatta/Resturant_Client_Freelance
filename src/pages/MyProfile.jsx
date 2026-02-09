import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/lib/supabase';
import { useUpsertProfileMutation } from '@/services/supabaseApi';
import { setProfile } from '@/features/guest/guestSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { Loader2, User, Phone, Mail, Shield, Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Valid phone number is required').or(z.literal('')),
});

const MyProfile = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);
    
    const [updateProfile] = useUpsertProfileMutation();

    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        resolver: zodResolver(profileSchema)
    });

    useEffect(() => {
        const fetchUserAndProfile = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) {
                    navigate('/login');
                    return;
                }
                setUser(user);

                // Fetch or Create Profile
                const { data: profileData, error: profileError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .maybeSingle();

                if (profileError) throw profileError;

                if (!profileData) {
                    // Auto-create profile if missing
                    const newProfile = {
                        id: user.id,
                        full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
                        role: 'customer'
                    };
                    const { data: created, error: createError } = await supabase
                        .from('profiles')
                        .insert(newProfile)
                        .select()
                        .single();
                    
                    if (createError) throw createError;
                    reset({
                        full_name: created.full_name || '',
                        phone: created.phone || ''
                    });
                    dispatch(setProfile(created));
                } else {
                    reset({
                        full_name: profileData.full_name || '',
                        phone: profileData.phone || ''
                    });
                    dispatch(setProfile(profileData));
                }
            } catch (error) {
                console.error(error);
                toast.error("Failed to load profile");
            } finally {
                setLoading(false);
            }
        };

        fetchUserAndProfile();
    }, [navigate, reset, dispatch]);

    const onSubmit = async (data) => {
        setIsUpdating(true);
        try {
            const { data: updated, error } = await updateProfile({
                id: user.id,
                ...data
            });

            if (error) throw error;
            
            toast.success("Profile updated successfully");
            dispatch(setProfile(updated));
        } catch (error) {
            console.error(error);
            toast.error("Failed to update profile");
        } finally {
            setIsUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 min-h-screen max-w-2xl">
            <Helmet>
                <title>My Profile | Aurora Bistro</title>
            </Helmet>

            <Button 
                variant="ghost" 
                onClick={() => navigate('/dashboard')}
                className="mb-6"
            >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>

            <div className="bg-card p-6 rounded-xl border shadow-sm space-y-8">
                <div className="flex items-center gap-4 border-b pb-6">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                        <User className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Manage Profile</h1>
                        <p className="text-muted-foreground text-sm">Keep your contact information up to date</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-muted-foreground" />
                                Email Address (Locked)
                            </Label>
                            <Input id="email" value={user?.email || ''} disabled className="bg-muted" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="full_name" className="flex items-center gap-2">
                                <User className="w-4 h-4 text-muted-foreground" />
                                Full Name
                            </Label>
                            <Input id="full_name" {...register('full_name')} placeholder="Enter your full name" />
                            {errors.full_name && <p className="text-destructive text-sm">{errors.full_name.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phone" className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-muted-foreground" />
                                Phone Number
                            </Label>
                            <Input id="phone" {...register('phone')} placeholder="e.g., +1 234 567 890" />
                            {errors.phone && <p className="text-destructive text-sm">{errors.phone.message}</p>}
                        </div>

                        <div className="space-y-2 pt-2">
                            <Label className="flex items-center gap-2">
                                <Shield className="w-4 h-4 text-muted-foreground" />
                                Account Settings
                            </Label>
                            <div className="p-3 bg-muted/30 rounded-lg text-xs text-muted-foreground">
                                Your account is currently active. For security settings like password changes, please visit the main security portal.
                            </div>
                        </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={isUpdating}>
                        {isUpdating ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Updating...</>
                        ) : (
                            <><Save className="mr-2 h-4 w-4" /> Save Changes</>
                        )}
                    </Button>
                </form>
            </div>
        </div>
    );
};

export default MyProfile;
