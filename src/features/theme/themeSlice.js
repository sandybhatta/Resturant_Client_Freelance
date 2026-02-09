import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  activeTheme: 'luxury', // 'luxury', 'fastfood', 'cafe'
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, action) => {
      state.activeTheme = action.payload;
    },
  },
});

export const { setTheme } = themeSlice.actions;
export default themeSlice.reducer;
