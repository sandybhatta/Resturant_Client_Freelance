import React from 'react';
import { useGetActiveEventsQuery } from '@/services/supabaseApi';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Helmet } from 'react-helmet-async';
import { Calendar, MapPin, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const EventsPage = () => {
  const { data: events, isLoading } = useGetActiveEventsQuery();

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      <Helmet>
        <title>Events | Aurora Bistro</title>
      </Helmet>

      <div className="text-center mb-12">
          <h1 className="text-4xl font-heading font-bold mb-4">Upcoming Events</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Join us for special nights, live music, and exclusive tasting menus.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {[1, 2, 3].map(i => <Skeleton key={i} className="h-96 w-full rounded-xl" />)}
        </div>
      ) : events && events.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((event) => (
                <motion.div 
                    key={event.id} 
                    className="bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                    whileHover={{ y: -5 }}
                >
                    <div className="h-48 bg-muted relative">
                        {event.banner_url ? (
                            <img 
                                src={event.banner_url} 
                                alt={event.title} 
                                className="w-full h-full object-cover" 
                                crossOrigin="anonymous"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Image</div>
                        )}
                        <div className="absolute top-4 left-4 bg-background/90 backdrop-blur px-3 py-1 rounded-md text-sm font-bold shadow-sm">
                            {new Date(event.event_date).toLocaleDateString()}
                        </div>
                    </div>
                    <div className="p-6 flex flex-col flex-grow">
                        <h3 className="text-2xl font-bold mb-2 font-heading">{event.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                            <Clock className="w-4 h-4" /> <span>{event.event_time.slice(0, 5)}</span>
                            <span className="mx-2">•</span>
                            <MapPin className="w-4 h-4" /> <span>{event.location}</span>
                        </div>
                        <p className="text-muted-foreground mb-6 line-clamp-3 flex-grow">{event.description}</p>
                        <Button className="w-full mt-auto">Book Now</Button>
                    </div>
                </motion.div>
            ))}
        </div>
      ) : (
         <div className="text-center py-20">
            <p className="text-xl text-muted-foreground">No upcoming events at the moment.</p>
        </div>
      )}
    </div>
  );
};
 
export default EventsPage;
