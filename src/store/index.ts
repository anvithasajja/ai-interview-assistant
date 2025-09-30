import { configureStore, combineReducers } from '@reduxjs/toolkit'
import candidatesReducer from './slices/candidatesSlice'
import sessionReducer from './slices/sessionSlice'
import { persistStore, persistReducer } from 'redux-persist'
import localForage from 'localforage'
import { useDispatch, useSelector } from 'react-redux'
import type { TypedUseSelectorHook } from 'react-redux'

const rootReducer = combineReducers({
  candidates: candidatesReducer,
  session: sessionReducer,
})

const persistedReducer = persistReducer(
  { key: 'app', storage: localForage, blacklist: [] },
  rootReducer
)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (gDM) => gDM({ serializableCheck: false })
})

export const persistor = persistStore(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppDispatch: () => AppDispatch = useDispatch
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector
