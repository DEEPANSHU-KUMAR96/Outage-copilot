import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import { statusService } from '../service/statusService';
import { INCIDENT_STATUS } from '../../../constants/status';

export const fetchDashboard = createAsyncThunk(
  'status/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      return await statusService.getDashboard();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
  // Skip if the previous request is still running
  { condition: (_, { getState }) => !getState().status.isFetching }
);

const initialState = {
  services: [],
  incidents: [],
  hasLoaded: false,
  isFetching: false,
  error: null,
};

const statusSlice = createSlice({
  name: 'status',
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.isFetching = true;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.services = Array.isArray(action.payload?.services) ? action.payload.services : [];
        state.incidents = Array.isArray(action.payload?.incidents) ? action.payload.incidents : [];
        state.hasLoaded = true;
        state.isFetching = false;
        state.error = null;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        // Keep the last good data on screen and just report the error
        state.isFetching = false;
        state.error = action.payload || 'Could not load status';
      });
  },
});

export const selectServices = (state) => state.status.services;
export const selectIncidents = (state) => state.status.incidents;
export const selectHasLoaded = (state) => state.status.hasLoaded;
export const selectStatusError = (state) => state.status.error;

export const selectOpenIncidents = createSelector([selectIncidents], (incidents) =>
  Array.isArray(incidents)
    ? incidents.filter((incident) => incident.status === INCIDENT_STATUS.OPEN)
    : []
);

export default statusSlice.reducer;