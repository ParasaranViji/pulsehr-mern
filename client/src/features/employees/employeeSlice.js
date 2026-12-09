import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";

const errMsg = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

export const fetchEmployees = createAsyncThunk(
  "employees/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      const clean = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== "" && v != null),
      );
      const { data } = await axiosClient.get("/employees", { params: clean });
      return data.data || [];
    } catch (err) {
      return rejectWithValue(errMsg(err, "Failed to load employees"));
    }
  },
);

export const createEmployeeRecord = createAsyncThunk(
  "employees/create",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.post("/employees", payload);
      return { item: data.data, message: data.message };
    } catch (err) {
      return rejectWithValue(errMsg(err, "Failed to create employee"));
    }
  },
);

export const deleteEmployeeRecord = createAsyncThunk(
  "employees/delete",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.delete(`/employees/${id}`);
      return { id: data.deletedId || id, message: data.message };
    } catch (err) {
      return rejectWithValue(errMsg(err, "Failed to delete employee"));
    }
  },
);

const employeeSlice = createSlice({
  name: "employees",
  initialState: {
    list: [],
    loading: false,
    saving: false,
    error: null,
    notice: null,
  },
  reducers: {
    clearEmployeeFeedback: (state) => {
      state.error = null;
      state.notice = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (s, a) => {
        s.loading = false;
        s.list = a.payload;
      })
      .addCase(fetchEmployees.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      .addCase(createEmployeeRecord.pending, (s) => {
        s.saving = true;
        s.error = null;
        s.notice = null;
      })
      .addCase(createEmployeeRecord.fulfilled, (s, a) => {
        s.saving = false;
        s.list.unshift(a.payload.item);
        s.notice = a.payload.message || "Employee created";
      })
      .addCase(createEmployeeRecord.rejected, (s, a) => {
        s.saving = false;
        s.error = a.payload;
      })
      .addCase(deleteEmployeeRecord.fulfilled, (s, a) => {
        s.list = s.list.filter((e) => e._id !== a.payload.id);
        s.notice = a.payload.message || "Employee removed";
      });
  },
});

export const { clearEmployeeFeedback } = employeeSlice.actions;
export const selectEmployeesState = (state) => state.employees;
export default employeeSlice.reducer;
