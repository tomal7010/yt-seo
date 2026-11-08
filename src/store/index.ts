import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import videoReducer from './slices/videoSlice';
import themeReducer from './slices/themeSlice';
import planReducer from './slices/planSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    video: videoReducer,
    theme: themeReducer,
    plan: planReducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
