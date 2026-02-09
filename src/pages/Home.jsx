import React, { useEffect } from 'react';
import HeroSection from '@/components/ui/HeroSection';
import FeaturedSlider from '@/components/ui/FeaturedSlider';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Star, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const HomePage = () => {
    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

  return (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="pb-20 md:pb-0"
    >
      <Helmet>
        <title>Home | Aurora Bistro</title>
        <meta name="description" content="Experience premium dining at Aurora Bistro." />
      </Helmet>

      <HeroSection />

      <FeaturedSlider />

      {/* About / Bento Grid Section */}
      <section className="py-20 container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 bg-card border rounded-2xl p-8 flex flex-col justify-center relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Clock className="w-32 h-32" />
                </div>
                <h3 className="text-3xl font-heading font-bold mb-4">Fastest Delivery in Town</h3>
                <p className="text-muted-foreground mb-6 max-w-md">We ensure your food arrives hot and fresh. Track your order in real-time and enjoy premium service.</p>
                <Link to="/menu">
                    <Button variant="secondary">View Menu <ArrowRight className="ml-2 w-4 h-4" /></Button>
                </Link>
            </div>
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-8 flex flex-col justify-center items-center text-center">
                <Star className="w-12 h-12 text-primary mb-4 fill-primary" />
                <h3 className="text-2xl font-bold mb-2">4.9/5 Rating</h3>
                <p className="text-muted-foreground">Loved by thousands of happy customers.</p>
            </div>
        </div>
      </section>

      {/* Testimonials Placeholder (Static for now, can come from API) */}
      <section className="py-20 bg-muted/50">
          <div className="container mx-auto px-4 text-center">
              <h2 className="text-3xl font-heading font-bold mb-12">What Our Customers Say</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-background p-6 rounded-xl shadow-sm border">
                          <div className="flex justify-center mb-4">
                              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-primary text-primary" />)}
                          </div>
                          <p className="italic text-muted-foreground mb-4">"Absolutely delicious! The best dining experience I've had in years. Highly recommended!"</p>
                          <h4 className="font-bold">- Sarah Johnson</h4>
                      </div>
                  ))}
              </div>
          </div>
      </section>
    </motion.div>
  );
};

export default HomePage;
