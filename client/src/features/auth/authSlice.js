import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";

// Safely hydrate persisted session from localStorage
const savedToken = localStorage.getItem("pulsehr_token");
let savedUser = null;
try {
  const rawUser = localStorage.getItem("pulsehr_user");
  savedUser = rawUser ? JSON.parse(rawUser) : null;
} catch {
  localStorage.removeItem("pulsehr_user");
}

// Async Thunk 1: POST /api/auth/login
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ username, password }, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.post("/auth/login", {
        username,
        password,
      });
      localStorage.setItem("pulsehr_token", data.token);
      localStorage.setItem("pulsehr_user", JSON.stringify(data.user));
      return data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Unable to connect to PulseHR server. Is the backend running?";
      return rejectWithValue(message);
    }
  },
);

// Async Thunk 2: GET /api/auth/me (verifies saved JWT on browser reload)
export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get("/auth/me");
      localStorage.setItem("pulsehr_user", JSON.stringify(data.user));
      return data.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Session expired",
      );
    }
  },
);

const initialState = {
  user: savedUser,
  token: savedToken,
  isAuthenticated: Boolean(savedToken && savedUser),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      localStorage.removeItem("pulsehr_token");
      localStorage.removeItem("pulsehr_user");
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login lifecycle
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Session refresh lifecycle
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        localStorage.removeItem("pulsehr_token");
        localStorage.removeItem("pulsehr_user");
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

// Reusable Selectors (FITA Redux Syllabus)
export const selectAuth = (state) => state.auth;
export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectUserRole = (state) => state.auth.user?.role || null;

export default authSlice.reducer;
