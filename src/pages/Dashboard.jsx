import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { Loader2, User, LogOut, Mail, Phone, Calendar, Shield } from 'lucide-react';
import { format } from 'date-fns';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const Dashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                // 1. Get Auth User
                const { data: { user }, error: authError } = await supabase.auth.getUser();
                if (authError) throw authError;
                if (!user) {
                    navigate('/login');
                    return;
                }
                setUser(user);

                // 2. Get Profile Data (use maybeSingle to avoid error on 0 rows)
                const { data: profileData, error: profileError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .maybeSingle();
                
                if (profileError) {
                    console.error("Error fetching profile:", profileError);
                }
                
                // 3. If no profile exists, create one
                if (!profileData && !profileError) {
                    console.log("No profile found, creating one...");
                    const { data: newProfile, error: createError } = await supabase
                        .from('profiles')
                        .insert({
                            id: user.id,
                            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
                            role: 'customer'
                        })
                        .select()
                        .single();
                    
                    if (createError) {
                        console.error("Error creating profile:", createError);
                    } else {
                        setProfile(newProfile);
                    }
                } else {
                    setProfile(profileData);
                }

            } catch (error) {
                console.error(error);
                // If auth error (401 or similar), redirect to login
                if (error.status === 401 || error.message.includes('Auth') || error.message.includes('session')) {
                    navigate('/login');
                } else {
                    toast.error("Failed to load user data");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [navigate]);

    const handleLogout = async () => {
        try {
            await supabase.auth.signOut();
            toast.success("Logged out successfully");
            navigate('/login');
        } catch (error) {
            toast.error("Error logging out");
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
        <div className="container mx-auto px-4 py-8 min-h-screen">
            <Helmet>
                <title>Dashboard | Aurora Bistro</title>
            </Helmet>

            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-6 rounded-xl border shadow-sm">
                    <div>
                        <h1 className="text-3xl font-heading font-bold">My Account</h1>
                        <p className="text-muted-foreground">Manage your profile and view your history</p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => navigate('/my-profile')}>
                            <User className="mr-2 h-4 w-4" />
                            Edit Profile
                        </Button>
                        <Button variant="destructive" onClick={handleLogout}>
                            <LogOut className="mr-2 h-4 w-4" />
                            Log Out
                        </Button>
                    </div>
                </div>

                {/* Profile Card */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 bg-card p-6 rounded-xl border shadow-sm flex flex-col items-center text-center space-y-4">
                        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-2">
                             <span className="text-4xl font-bold text-primary">
                                 {profile?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                             </span>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">{profile?.full_name || 'Guest User'}</h2>
                            <span className="inline-block px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-xs font-medium capitalize mt-1">
                                {profile?.role || 'Customer'}
                            </span>
                        </div>
                    </div>

                    <div className="md:col-span-2 bg-card p-6 rounded-xl border shadow-sm space-y-4">
                        <h3 className="text-lg font-bold border-b pb-2 mb-4">Profile Details</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div className="space-y-1">
                                 <Label className="text-muted-foreground flex items-center gap-2"><Mail className="w-3 h-3" /> Email</Label>
                                 <p className="font-medium">{user?.email}</p>
                             </div>
                             
                             <div className="space-y-1">
                                 <Label className="text-muted-foreground flex items-center gap-2"><User className="w-3 h-3" /> User ID</Label>
                                 <p className="font-mono text-xs text-muted-foreground break-all">{user?.id}</p>
                             </div>

                             <div className="space-y-1">
                                 <Label className="text-muted-foreground flex items-center gap-2"><Phone className="w-3 h-3" /> Phone</Label>
                                 <p className="font-medium">{profile?.phone || 'Not set'}</p>
                             </div>

                             <div className="space-y-1">
                                 <Label className="text-muted-foreground flex items-center gap-2"><Calendar className="w-3 h-3" /> Member Since</Label>
                                 <p className="font-medium">
                                     {user?.created_at ? format(new Date(user.created_at), 'MMMM d, yyyy') : 'N/A'}
                                 </p>
                             </div>

                             <div className="space-y-1">
                                 <Label className="text-muted-foreground flex items-center gap-2"><Shield className="w-3 h-3" /> Account Status</Label>
                                 <p className="font-medium text-green-500 flex items-center gap-1">
                                     <span className="w-2 h-2 rounded-full bg-green-500"></span> Active
                                 </p>
                             </div>

                             <div className="space-y-1">
                                 <Label className="text-muted-foreground flex items-center gap-2"><Calendar className="w-3 h-3" /> Last Sign In</Label>
                                 <p className="font-medium">
                                     {user?.last_sign_in_at ? format(new Date(user.last_sign_in_at), 'MMM d, yyyy h:mm a') : 'N/A'}
                                 </p>
                             </div>
                        </div>
                    </div>
                </div>

                {/* Placeholder for Order History */}
                <div className="bg-card p-6 rounded-xl border shadow-sm">
                    <h3 className="text-lg font-bold mb-4">Recent Orders</h3>
                    <div className="p-8 text-center text-muted-foreground bg-muted/20 rounded-lg dashed border border-muted-foreground/20">
                        <p>Order history integration coming soon...</p>
                        <Button variant="link" onClick={() => navigate('/menu')}>Start a new order</Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
