import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { telegramService } from '../service/telegramService';
import { logout } from '../../auth/state/authSlice';

// Every thunk handles errors the same way
const createTelegramThunk = (type, call) =>
  createAsyncThunk(type, async (_, { rejectWithValue }) => {
    try {
      return await call();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  });

export const fetchTelegramStatus = createTelegramThunk('telegram/fetchStatus', telegramService.getStatus);
export const createTelegramLink = createTelegramThunk('telegram/createLink', telegramService.createLink);
export const disconnectTelegram = createTelegramThunk('telegram/disconnect', telegramService.disconnect);

const initialState = {
  isConnected: null, // null = not known yet
  link: null, // { url, expiresAt } while the user has not pressed Start yet
  isWorking: false,
  error: null,
};

const telegramSlice = createSlice({
  name: 'telegram',
  initialState,
  reducers: {
    clearTelegramLink: (state) => {
      state.link = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTelegramStatus.fulfilled, (state, action) => {
        state.isConnected = action.payload.connected;
        state.error = null;
        if (action.payload.connected) state.link = null;
      })
      .addCase(fetchTelegramStatus.rejected, (state, action) => {
        // Polling errors are quiet once we know the status; only the first load reports one
        if (state.isConnected === null) state.error = action.payload || 'Could not load Telegram status';
      })
      .addCase(createTelegramLink.pending, (state) => {
        state.isWorking = true;
        state.error = null;
      })
      .addCase(createTelegramLink.fulfilled, (state, action) => {
        state.isWorking = false;
        state.link = action.payload;
      })
      .addCase(createTelegramLink.rejected, (state, action) => {
        state.isWorking = false;
        state.error = action.payload || 'Could not create the link';
      })
      .addCase(disconnectTelegram.pending, (state) => {
        state.isWorking = true;
        state.error = null;
      })
      .addCase(disconnectTelegram.fulfilled, (state) => {
        state.isWorking = false;
        state.isConnected = false;
        state.link = null;
      })
      .addCase(disconnectTelegram.rejected, (state, action) => {
        state.isWorking = false;
        state.error = action.payload || 'Could not disconnect';
      })
      // Nothing from one user should be visible to the next one
      .addCase(logout.fulfilled, () => initialState);
  },
});

export const { clearTelegramLink } = telegramSlice.actions;

export const selectTelegram = (state) => state.telegram;

export default telegramSlice.reducer;