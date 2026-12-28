import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aiService } from '../service/aiService';
import { logout } from '../../auth/state/authSlice';

// The draft is returned to the caller instead of stored here,
// because the user edits it in the form straight away.
export const generateDraft = createAsyncThunk(
  'ai/generateDraft',
  async (payload, { rejectWithValue }) => {
    try {
      return await aiService.generateDraft(payload);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = { isGenerating: false, error: null };

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(generateDraft.pending, (state) => {
        state.isGenerating = true;
        state.error = null;
      })
      .addCase(generateDraft.fulfilled, (state) => {
        state.isGenerating = false;
      })
      .addCase(generateDraft.rejected, (state, action) => {
        state.isGenerating = false;
        state.error = action.payload || 'Could not generate a draft';
      })
      // Nothing from one user should be visible to the next one
      .addCase(logout.fulfilled, () => initialState);
  },
});

export const selectIsGenerating = (state) => state.ai.isGenerating;
export const selectAiError = (state) => state.ai.error;

export default aiSlice.reducer;