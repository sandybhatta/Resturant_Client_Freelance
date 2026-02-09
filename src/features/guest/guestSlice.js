import { createSlice } from '@reduxjs/toolkit';

const getInitialGuestId = () => {
  const storedId = localStorage.getItem('aurora_guest_id');
  if (storedId) return storedId;
  const newId = crypto.randomUUID();
  localStorage.setItem('aurora_guest_id', newId);
  return newId;
};

const initialState = {
  guestId: getInitialGuestId(),
  profile: null,
};

const guestSlice = createSlice({
  name: 'guest',
  initialState,
  reducers: {
    setProfile: (state, action) => {
      state.profile = action.payload;
    },
  },
});

export const { setProfile } = guestSlice.actions;
export default guestSlice.reducer;
