import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetProfileQuery } from '@/services/supabaseApi';
import { setProfile } from '@/features/guest/guestSlice';

export const useGuestSync = () => {
  const dispatch = useDispatch();
  const guestId = useSelector((state) => state.guest.guestId);
  
  // Skip fetching if no guestId (shouldn't happen)
  const { data: profile, isSuccess } = useGetProfileQuery(guestId, {
    skip: !guestId,
  });

  useEffect(() => {
    if (isSuccess && profile) {
      dispatch(setProfile(profile));
    }
  }, [isSuccess, profile, dispatch]);
  
  return { guestId, profile };
};
