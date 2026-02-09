import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // defaults to localStorage for web
import { combineReducers } from 'redux';
import { supabaseApi } from '@/services/supabaseApi';
import themeReducer from '@/features/theme/themeSlice';
import cartReducer from '@/features/cart/cartSlice';
import guestReducer from '@/features/guest/guestSlice';

const rootReducer = combineReducers({
  theme: themeReducer,
  cart: cartReducer,
  guest: guestReducer,
  [supabaseApi.reducerPath]: supabaseApi.reducer,
});

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['cart', 'theme', 'guest'], // persist these slices
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(supabaseApi.middleware),
});

export const persistor = persistStore(store);
