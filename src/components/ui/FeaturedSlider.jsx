import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectCoverflow } from 'swiper/modules';
import { useGetFeaturedItemsQuery } from '@/services/supabaseApi';
import MenuCard from './MenuCard';
import { Skeleton } from './skeleton';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-coverflow';

const FeaturedSlider = () => {
  const { data: featuredItems, isLoading } = useGetFeaturedItemsQuery();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-center mb-8">Featured Delights</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-[400px] w-full rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!featuredItems || featuredItems.length === 0) return null;

  return (
    <section className="py-20 bg-muted/30 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
            <span className="text-primary font-bold tracking-widest uppercase text-sm">Chef's Selection</span>
            <h2 className="text-3xl md:text-5xl font-heading font-bold mt-2">Featured Delights</h2>
        </div>

        <Swiper
          modules={[Navigation, Pagination, Autoplay, EffectCoverflow]}
          effect="coverflow"
          grabCursor={true}
          centeredSlides={true}
          slidesPerView={'auto'}
          coverflowEffect={{
            rotate: 50,
            stretch: 0,
            depth: 100,
            modifier: 1,
            slideShadows: true,
          }}
          pagination={{ clickable: true }}
          autoplay={{ delay: 3000, disableOnInteraction: false }}
          breakpoints={{
            640: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="pb-12"
        >
          {featuredItems.map((item) => (
            <SwiperSlide key={item.id} className="w-[300px] sm:w-[350px]">
              <div className="h-full p-2">
                <MenuCard item={item} />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

export default FeaturedSlider;
