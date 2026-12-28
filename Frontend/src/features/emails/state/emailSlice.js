import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { emailService } from '../service/emailService';
import { logout } from '../../auth/state/authSlice';

export const sendEmail = createAsyncThunk('emails/send', async (payload, { rejectWithValue }) => {
  try {
    return await emailService.send(payload);
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchEmailStatus = createAsyncThunk(
  'emails/fetchStatus',
  async (jobId, { rejectWithValue }) => {
    try {
      return await emailService.getStatus(jobId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = { jobId: null, job: null, isSending: false, error: null };

const emailSlice = createSlice({
  name: 'emails',
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(sendEmail.pending, (state) => {
        // A new email starts with a clean slate
        state.isSending = true;
        state.error = null;
        state.jobId = null;
        state.job = null;
      })
      .addCase(sendEmail.fulfilled, (state, action) => {
        state.isSending = false;
        state.jobId = action.payload.jobId;
      })
      .addCase(sendEmail.rejected, (state, action) => {
        state.isSending = false;
        state.error = action.payload || 'Could not send the email';
      })
      .addCase(fetchEmailStatus.fulfilled, (state, action) => {
        // Ignore a late answer that belongs to an older email
        if (action.meta.arg === state.jobId) state.job = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState);
  },
});

export const selectJobId = (state) => state.emails.jobId;
export const selectJob = (state) => state.emails.job;
export const selectIsSending = (state) => state.emails.isSending;
export const selectSendError = (state) => state.emails.error;

export default emailSlice.reducer;