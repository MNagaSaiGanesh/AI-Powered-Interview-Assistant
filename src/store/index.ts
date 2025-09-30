import { configureStore } from '@reduxjs/toolkit';
import { combineReducers } from 'redux';
import interviewReducer from './interviewSlice';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage';

// For now, we'll keep the local storage for simplicity
// In a full implementation, we would replace this with API calls to the backend
const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['interview'] // only interview will be persisted
};

const rootReducer = combineReducers({
  interview: interviewReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;