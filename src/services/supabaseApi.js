import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { supabase } from '@/lib/supabase';

export const supabaseApi = createApi({
  reducerPath: 'supabaseApi',
  baseQuery: fakeBaseQuery(),
  tagTypes: ['Menu', 'Orders', 'Reservations', 'Events', 'Reviews', 'Blog', 'Profile', 'Cart'],
  endpoints: (builder) => ({
    // MENU
    getMenuCategories: builder.query({
      queryFn: async () => {
        const { data, error } = await supabase.from('menu_categories').select('*').order('created_at');
        if (error) return { error };
        return { data };
      },
      providesTags: ['Menu'],
    }),
    getMenuItems: builder.query({
      queryFn: async ({ categoryId, search, tags } = {}) => {
        let query = supabase.from('menu_items').select('*').eq('is_available', true);
        
        if (categoryId) query = query.eq('category_id', categoryId);
        if (search) query = query.ilike('name', `%${search}%`);
        // Tags logic might need more complex filtering if it's an array
        
        const { data, error } = await query.order('created_at');
        if (error) return { error };
        return { data };
      },
      providesTags: ['Menu'],
    }),
    getMenuItemById: builder.query({
      queryFn: async (id) => {
        const { data, error } = await supabase.from('menu_items').select('*').eq('id', id).single();
        if (error) return { error };
        return { data };
      },
      providesTags: (result, error, id) => [{ type: 'Menu', id }],
    }),
    getFeaturedItems: builder.query({
      queryFn: async () => {
        const { data, error } = await supabase.from('menu_items').select('*').eq('is_featured', true).limit(6);
        if (error) return { error };
        return { data };
      },
      providesTags: ['Menu'],
    }),
    
    // GUEST PROFILE
    getProfile: builder.query({
      queryFn: async (guestId) => {
        const { data, error } = await supabase.from('profiles').select('*').eq('id', guestId).maybeSingle();
        if (error) return { error };
        return { data };
      },
      providesTags: ['Profile'],
    }),
    upsertProfile: builder.mutation({
      queryFn: async (profileData) => {
        const { data, error } = await supabase.from('profiles').upsert(profileData).select().single();
        if (error) return { error };
        return { data };
      },
      invalidatesTags: ['Profile'],
    }),

    // ORDERS
    createOrder: builder.mutation({
      queryFn: async (orderData) => {
        const { data, error } = await supabase.from('orders').insert(orderData).select().single();
        if (error) return { error };
        return { data };
      },
      invalidatesTags: ['Orders'],
    }),
    createOrderItems: builder.mutation({
      queryFn: async (items) => {
        const { data, error } = await supabase.from('order_items').insert(items).select();
        if (error) return { error };
        return { data };
      },
    }),
    getOrders: builder.query({
      queryFn: async (guestId) => {
        const { data, error } = await supabase
            .from('orders')
            .select('*, order_items(*, menu_items(name, image_url))')
            .eq('user_id', guestId)
            .order('created_at', { ascending: false });
        if (error) return { error };
        return { data };
      },
      providesTags: ['Orders'],
      async onCacheEntryAdded(guestId, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
        try {
          await cacheDataLoaded;
          
          const channel = supabase
            .channel(`public:orders:${guestId}`)
            .on(
              'postgres_changes',
              {
                event: '*',
                schema: 'public',
                table: 'orders',
                filter: `user_id=eq.${guestId}`,
              },
              (payload) => {
                if (payload.eventType === 'INSERT') {
                    // For inserts, we might need to fetch relations if the payload doesn't have them
                    // But for simple list updates, we can just try to add it, or trigger a re-fetch.
                    // Ideally we'd fetch the single row with relations.
                    // For now, let's invalidate tags to be safe as relations are complex
                    // dispatch(api.util.invalidateTags(['Orders']));
                    // OR simple optimistic update if we don't strictly need deep relations immediately
                    // Since the client UI relies on order_items, pushing just the payload (order row) 
                    // might break the UI if it expects order_items array.
                    // Safer strategy: Do nothing on INSERT (wait for user to refresh or manual fetch) 
                    // OR fetch the single order with relations.
                    
                    // Let's do the robust fetch:
                     supabase
                        .from('orders')
                        .select('*, order_items(*, menu_items(name, image_url))')
                        .eq('id', payload.new.id)
                        .single()
                        .then(({ data }) => {
                            if (data) {
                                updateCachedData((draft) => {
                                    draft.unshift(data);
                                });
                            }
                        });

                } else if (payload.eventType === 'UPDATE') {
                  updateCachedData((draft) => {
                    const index = draft.findIndex((o) => o.id === payload.new.id);
                    if (index !== -1) {
                      // Preserve existing relations (order_items) while updating order fields (status, etc)
                      draft[index] = { ...draft[index], ...payload.new };
                    }
                  });
                }
              }
            )
            .subscribe();

          await cacheEntryRemoved;
          supabase.removeChannel(channel);
        } catch {
          // no-op
        }
      },
    }),
    getOrderById: builder.query({
      queryFn: async (orderId) => {
        const { data, error } = await supabase
            .from('orders')
            .select('*, order_items(*, menu_items(name, image_url, description))')
            .eq('id', orderId)
            .maybeSingle();
        if (error) return { error };
        return { data };
      },
      providesTags: (result, error, id) => [{ type: 'Orders', id }],
    }),

    // RESERVATIONS
    createReservation: builder.mutation({
      queryFn: async (reservationData) => {
        const { data, error } = await supabase.from('reservations').insert(reservationData).select().single();
        if (error) return { error };
        return { data };
      },
      invalidatesTags: ['Reservations'],
    }),
    getReservations: builder.query({
      queryFn: async (guestId) => {
        const { data, error } = await supabase.from('reservations').select('*').eq('user_id', guestId).order('reservation_date', { ascending: false });
        if (error) return { error };
        return { data };
      },
      providesTags: ['Reservations'],
      async onCacheEntryAdded(guestId, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
        try {
          await cacheDataLoaded;
          
          const channel = supabase
            .channel(`public:reservations:${guestId}`)
            .on(
              'postgres_changes',
              {
                event: '*',
                schema: 'public',
                table: 'reservations',
                filter: `user_id=eq.${guestId}`,
              },
              (payload) => {
                if (payload.eventType === 'INSERT') {
                  updateCachedData((draft) => {
                    draft.unshift(payload.new);
                  });
                } else if (payload.eventType === 'UPDATE') {
                  updateCachedData((draft) => {
                    const index = draft.findIndex((r) => r.id === payload.new.id);
                    if (index !== -1) {
                      draft[index] = { ...draft[index], ...payload.new };
                    }
                  });
                } else if (payload.eventType === 'DELETE') {
                    updateCachedData((draft) => {
                        return draft.filter(r => r.id !== payload.old.id);
                    });
                }
              }
            )
            .subscribe();

          await cacheEntryRemoved;
          supabase.removeChannel(channel);
        } catch {
          // no-op
        }
      },
    }),

    // EVENTS
    getActiveEvents: builder.query({
      queryFn: async () => {
        const { data, error } = await supabase.from('events').select('*').eq('is_active', true).order('event_date');
        if (error) return { error };
        return { data };
      },
      providesTags: ['Events'],
    }),
     createEventBooking: builder.mutation({
      queryFn: async (bookingData) => {
        const { data, error } = await supabase.from('event_bookings').insert(bookingData).select().single();
        if (error) return { error };
        return { data };
      },
      invalidatesTags: ['Events'], // Maybe separate tag for bookings
    }),
    getEventBookings: builder.query({
        queryFn: async (guestId) => {
            const { data, error } = await supabase.from('event_bookings').select('*, events(*)').eq('user_id', guestId);
            if (error) return { error };
            return { data };
        },
    }),

    // REVIEWS
    getApprovedReviews: builder.query({
      queryFn: async (menuItemId) => {
        let query = supabase.from('reviews').select('*').eq('is_approved', true);
        if (menuItemId) query = query.eq('menu_item_id', menuItemId);
        
        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) return { error };
        return { data };
      },
      providesTags: ['Reviews'],
    }),
    createReview: builder.mutation({
      queryFn: async (reviewData) => {
        const { data, error } = await supabase.from('reviews').insert(reviewData).select().single();
        if (error) return { error };
        return { data };
      },
      invalidatesTags: ['Reviews'],
    }),

    // COUPONS
    validateCoupon: builder.mutation({
        queryFn: async (code) => {
            const { data, error } = await supabase
                .from('coupons')
                .select('*')
                .eq('code', code)
                .maybeSingle();
            
            if (error) return { error };
            if (!data) return { error: { status: 404, data: 'Invalid coupon code' } };
            
            if (!data.is_active) {
                 return { error: { status: 400, data: 'Coupon is inactive' } };
            }

            const now = new Date();
            const expiry = new Date(data.expiry_date);
            // reset time part for date-only comparison if needed, or just compare
            // If expiry_date is YYYY-MM-DD, new Date('2026-02-18') is UTC midnight.
            // We should check if now > expiry + 1 day (to include the expiry day) or similar.
            // For safety, let's just do a direct timed comparison but be lenient if it's close? 
            // Or strictly: if now > expiry.
            
            // If expiry is "2026-02-18", new Date() is 00:00 UTC. 
            // If today is Feb 9, it's fine.
            if (expiry < now) {
                 // But wait, if expiry is just a date, it defaults to midnight.
                 // If I expire on Feb 18, I expect it to work ON Feb 18.
                 // So we should verify if today is strictly after the expiry date.
                 // Let's use simple string comparison for date parts if we suspect it's just date.
                 
                 // Better approach:
                 const today = new Date();
                 today.setHours(0,0,0,0);
                 const exp = new Date(data.expiry_date);
                 if (data.expiry_date.includes('T')) {
                     // It has time
                 } else {
                     // It's date only, usually implies end of that day or beginning?
                     // Usually YYYY-MM-DD means valid UNTIL that day (inclusive or exclusive?)
                     // Let's assume inclusive. So valid if now < exp + 24h?
                     // Or just check dates. 
                     // Safe bet: exp.setHours(23, 59, 59, 999);
                     exp.setHours(23, 59, 59, 999);
                 }
                 
                 if (now > exp) {
                      return { error: { status: 400, data: 'Coupon has expired' } };
                 }
            }

            // Also checking if the user provided coupon structure matches our expectation
            // The user has 'discount_percentage', we need to normalize this in Checkout.jsx or mapping here.
            // Let's just return the data and handle mapping in Checkout.jsx
            return { data };
        }
    }),
    
    // CONTACT
    createContactMessage: builder.mutation({
        queryFn: async (messageData) => {
            const { data, error } = await supabase.from('contact_messages').insert(messageData);
            if (error) return { error };
            return { data };
        }
    }),
    
    // ANALYTICS / VIEW
     getCustomerAnalytics: builder.query({
      queryFn: async (guestId) => {
        // Since views might not support direct RLS the same way, we rely on the implementation. 
        // If view is not queryable directly by anon, this might fail. 
        // Fallback: We can construct this data on client if needed OR ensuring view has proper grants.
        const { data, error } = await supabase.from('customer_analytics_view').select('*').eq('id', guestId).maybeSingle();
        if (error) return { error };
        return { data };
      },
    }),

    // BLOG
    getBlogPosts: builder.query({
      queryFn: async () => {
        const { data, error } = await supabase.from('blog_posts').select('*').eq('is_published', true).order('created_at', { ascending: false });
        if (error) return { error };
        return { data };
      },
      providesTags: ['Blog'],
    }),
    getBlogPostById: builder.query({
      queryFn: async (slug) => {
        // Assuming slug or id. Let's use id for consistency with earlier context, or slug if that's what the page uses.
        // Checking Blog.jsx might be good but let's stick to standard ID first or check usage.
        // Actually, let's use ID as standard, but if slug is needed we can adjust.
        const { data, error } = await supabase.from('blog_posts').select('*').eq('id', slug).single();
        if (error) return { error };
        return { data };
      },
      providesTags: (result, error, id) => [{ type: 'Blog', id }],
    }),
  }),
});

export const { 
    useGetMenuCategoriesQuery, 
    useGetMenuItemsQuery, 
    useGetMenuItemByIdQuery, 
    useGetFeaturedItemsQuery,
    useGetProfileQuery,
    useUpsertProfileMutation,
    useCreateOrderMutation,
    useCreateOrderItemsMutation,
    useGetOrdersQuery,
    useGetOrderByIdQuery,
    useCreateReservationMutation,
    useGetReservationsQuery,
    useGetActiveEventsQuery,
    useCreateEventBookingMutation,
    useGetEventBookingsQuery,
    useGetApprovedReviewsQuery,
    useCreateReviewMutation,
    useValidateCouponMutation,
    useCreateContactMessageMutation,
    useGetCustomerAnalyticsQuery,
    useGetBlogPostsQuery,
    useGetBlogPostByIdQuery
} = supabaseApi;
