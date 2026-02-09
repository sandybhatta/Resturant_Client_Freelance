import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js'; // Fallback if helper not installed
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { Loader2, Mail, Lock, User, Phone } from 'lucide-react';

// Supabase client (should ideally be from context, but initializing here for safety if context missing)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const signupSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Valid phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const Signup = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    
    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(signupSchema)
    });

    const onSubmit = async (data) => {
        setIsLoading(true);
        try {
            // 1. Sign Up
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: data.email,
                password: data.password,
                options: {
                    data: {
                        full_name: data.fullName,
                        phone: data.phone,
                    }
                }
            });

            if (authError) throw authError;

            if (authData.user) {
                // 2. Create Profile (Manually, if triggers don't exist. Trigger is safer but manual is requested)
                // Note: If you have a trigger on auth.users -> public.profiles, this might duplicate or fail.
                // Assuming "Enable insert for authenticated users" policy exists on profiles.
                
                const { error: profileError } = await supabase
                    .from('profiles')
                    .insert([
                        {
                            id: authData.user.id,
                            full_name: data.fullName,
                            phone: data.phone,
                            role: 'customer', // Default role
                            email: data.email
                        }
                    ]);

                // If triggers exist, profileError might be safely ignored if it's "duplicate key".
                if (profileError && !profileError.message.includes('duplicate')) {
                    console.error("Profile creation warning:", profileError);
                    // Don't block success mainly
                }

                toast.success("Account created successfully!");
                navigate('/dashboard');
            }
        } catch (error) {
            console.error(error);
            toast.error(error.message || "Signup failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-16 max-w-md min-h-screen flex items-center justify-center">
            <Helmet>
                <title>Sign Up | Aurora Bistro</title>
            </Helmet>

            <div className="bg-card w-full p-8 rounded-xl border shadow-lg">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-heading font-bold mb-2">Create Account</h1>
                    <p className="text-muted-foreground">Join us for exclusive offers and faster checkout</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <div className="relative">
                            <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input id="fullName" className="pl-9" {...register('fullName')} placeholder="John Doe" />
                        </div>
                        {errors.fullName && <p className="text-destructive text-sm">{errors.fullName.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input id="email" type="email" className="pl-9" {...register('email')} placeholder="john@example.com" />
                        </div>
                        {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
                    </div>

                    <div className="space-y-2">
                         <Label htmlFor="phone">Phone</Label>
                         <div className="relative">
                             <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                             <Input id="phone" className="pl-9" {...register('phone')} placeholder="+1 234 567 890" />
                         </div>
                         {errors.phone && <p className="text-destructive text-sm">{errors.phone.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input id="password" type="password" className="pl-9" {...register('password')} placeholder="••••••••" />
                        </div>
                        {errors.password && <p className="text-destructive text-sm">{errors.password.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm Password</Label>
                         <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input id="confirmPassword" type="password" className="pl-9" {...register('confirmPassword')} placeholder="••••••••" />
                        </div>
                        {errors.confirmPassword && <p className="text-destructive text-sm">{errors.confirmPassword.message}</p>}
                    </div>

                    <Button type="submit" size="lg" className="w-full mt-6" disabled={isLoading}>
                        {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating Account...</> : 'Sign Up'}
                    </Button>
                </form>
                
                <div className="mt-6 text-center text-sm">
                    <p className="text-muted-foreground">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary hover:underline font-medium">Log In</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
