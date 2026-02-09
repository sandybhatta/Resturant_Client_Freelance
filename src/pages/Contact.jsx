import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCreateContactMessageMutation } from '@/services/supabaseApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { Loader2, Mail, Phone, MapPin } from 'lucide-react';

const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

const ContactPage = () => {
    const [createContactMessage, { isLoading }] = useCreateContactMessageMutation();

    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        resolver: zodResolver(contactSchema),
    });

    const onSubmit = async (data) => {
        try {
            await createContactMessage({
                name: data.name,
                email: data.email,
                message: data.message,
            }).unwrap();

            toast.success("Message sent successfully! We'll get back to you soon.");
            reset();
        } catch (error) {
            console.error(error);
            toast.error("Failed to send message. Please try again.");
        }
    };

  return (
    <div className="container mx-auto px-4 py-12 min-h-screen">
      <Helmet>
        <title>Contact Us | Aurora Bistro</title>
      </Helmet>
      
      <div className="text-center mb-12">
          <h1 className="text-4xl font-heading font-bold mb-4">Get in Touch</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Have a question or feedback? We'd love to hear from you.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Contact Info */}
          <div className="space-y-8">
              <div className="bg-card p-6 rounded-xl border shadow-sm">
                  <h3 className="font-bold text-xl mb-4">Contact Information</h3>
                  <div className="space-y-4">
                      <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                              <Phone className="w-5 h-5" />
                          </div>
                          <div>
                              <p className="text-sm text-muted-foreground">Phone</p>
                              <p className="font-medium">+1 (555) 123-4567</p>
                          </div>
                      </div>
                      <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                              <Mail className="w-5 h-5" />
                          </div>
                          <div>
                              <p className="text-sm text-muted-foreground">Email</p>
                              <p className="font-medium">contact@aurorabistro.com</p>
                          </div>
                      </div>
                      <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                              <MapPin className="w-5 h-5" />
                          </div>
                          <div>
                              <p className="text-sm text-muted-foreground">Location</p>
                              <p className="font-medium">123 Culinary Ave, Foodie City, FC 90210</p>
                          </div>
                      </div>
                  </div>
              </div>

              <div className="bg-card p-6 rounded-xl border shadow-sm h-[300px] flex items-center justify-center bg-muted/20">
                  <p className="text-muted-foreground">Map Placeholder</p>
              </div>
          </div>

          {/* Contact Form */}
          <div className="bg-card p-8 rounded-xl border shadow-sm">
            <h3 className="font-bold text-xl mb-6">Send us a Message</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" {...register('name')} placeholder="Your Name" />
                    {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
                </div>
                
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" {...register('email')} placeholder="your@email.com" />
                    {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea id="message" {...register('message')} placeholder="How can we help you?" className="min-h-[150px]" />
                    {errors.message && <p className="text-destructive text-sm">{errors.message.message}</p>}
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                    {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</> : 'Send Message'}
                </Button>
            </form>
          </div>
      </div>
    </div>
  );
};

export default ContactPage;
