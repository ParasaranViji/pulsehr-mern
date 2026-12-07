import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";

const initialState = {
  itemsByResource: {
    "job-titles": [],
    "pay-grades": [],
    "employment-statuses": [],
    departments: [],
    locations: [],
  },
  users: [],
  auditLogs: [],
  loading: false,
  saving: false,
  userSaving: false,
  error: null,
  successMessage: null,
};

const extractError = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export const fetchAdminResource = createAsyncThunk(
  "admin/fetchResource",
  async (resource, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get(`/admin/${resource}`);
      return { resource, items: data.data || [] };
    } catch (error) {
      return rejectWithValue(extractError(error, `Failed to load ${resource}`));
    }
  },
);

export const createAdminItem = createAsyncThunk(
  "admin/createItem",
  async ({ resource, payload }, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.post(`/admin/${resource}`, payload);
      return {
        resource,
        item: data.data,
        message: data.message || "Record created",
      };
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to create record"));
    }
  },
);

export const updateAdminItem = createAsyncThunk(
  "admin/updateItem",
  async ({ resource, id, payload }, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.put(
        `/admin/${resource}/${id}`,
        payload,
      );
      return {
        resource,
        item: data.data,
        message: data.message || "Record updated",
      };
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to update record"));
    }
  },
);

export const deleteAdminItem = createAsyncThunk(
  "admin/deleteItem",
  async ({ resource, id }, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.delete(`/admin/${resource}/${id}`);
      return {
        resource,
        id,
        message: data.message || "Record deleted",
      };
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to delete record"));
    }
  },
);

export const bulkDeleteAdminItems = createAsyncThunk(
  "admin/bulkDeleteItems",
  async ({ resource, ids }, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.post(
        `/admin/${resource}/bulk-delete`,
        {
          ids,
        },
      );
      return {
        resource,
        ids,
        message: data.message || `${ids.length} record(s) deleted`,
      };
    } catch (error) {
      return rejectWithValue(
        extractError(error, "Failed to delete selected records"),
      );
    }
  },
);

export const fetchAdminUsers = createAsyncThunk(
  "admin/fetchUsers",
  async (params = {}, { rejectWithValue }) => {
    try {
      const cleanParams = {};
      if (params.search?.trim()) cleanParams.search = params.search.trim();
      if (params.role) cleanParams.role = params.role;
      if (params.status) cleanParams.status = params.status;

      const { data } = await axiosClient.get("/admin/users", {
        params: cleanParams,
      });
      return data.data || [];
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to load users"));
    }
  },
);

export const createAdminUser = createAsyncThunk(
  "admin/createUser",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.post("/admin/users", payload);
      return {
        user: data.data,
        message: data.message || "User created successfully",
      };
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to create user"));
    }
  },
);

export const updateAdminUser = createAsyncThunk(
  "admin/updateUser",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.put(`/admin/users/${id}`, payload);
      return {
        user: data.data,
        message: data.message || "User updated successfully",
      };
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to update user"));
    }
  },
);

export const toggleAdminUserStatus = createAsyncThunk(
  "admin/toggleUserStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.patch(`/admin/users/${id}/status`, {
        status,
      });
      return {
        user: data.data,
        message: data.message || "User status updated",
      };
    } catch (error) {
      return rejectWithValue(
        extractError(error, "Failed to update user status"),
      );
    }
  },
);

export const deleteAdminUser = createAsyncThunk(
  "admin/deleteUser",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.delete(`/admin/users/${id}`);
      return {
        id,
        message: data.message || "User deleted",
      };
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to delete user"));
    }
  },
);

export const fetchAuditLogs = createAsyncThunk(
  "admin/fetchAuditLogs",
  async (limit = 50, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get("/admin/audit-logs", {
        params: { limit },
      });
      return data.data || [];
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to load audit logs"));
    }
  },
);

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearAdminFeedback: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminResource.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminResource.fulfilled, (state, action) => {
        state.loading = false;
        state.itemsByResource[action.payload.resource] = action.payload.items;
      })
      .addCase(fetchAdminResource.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createAdminItem.pending, (state) => {
        state.saving = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createAdminItem.fulfilled, (state, action) => {
        state.saving = false;
        const list = state.itemsByResource[action.payload.resource] || [];
        state.itemsByResource[action.payload.resource] = [
          action.payload.item,
          ...list,
        ];
        state.successMessage = action.payload.message;
      })
      .addCase(createAdminItem.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateAdminItem.pending, (state) => {
        state.saving = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateAdminItem.fulfilled, (state, action) => {
        state.saving = false;
        const list = state.itemsByResource[action.payload.resource] || [];
        state.itemsByResource[action.payload.resource] = list.map((entry) =>
          entry._id === action.payload.item._id ? action.payload.item : entry,
        );
        state.successMessage = action.payload.message;
      })
      .addCase(updateAdminItem.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteAdminItem.pending, (state) => {
        state.saving = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(deleteAdminItem.fulfilled, (state, action) => {
        state.saving = false;
        const list = state.itemsByResource[action.payload.resource] || [];
        state.itemsByResource[action.payload.resource] = list.filter(
          (entry) => entry._id !== action.payload.id,
        );
        state.successMessage = action.payload.message;
      })
      .addCase(deleteAdminItem.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(bulkDeleteAdminItems.pending, (state) => {
        state.saving = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(bulkDeleteAdminItems.fulfilled, (state, action) => {
        state.saving = false;
        const idSet = new Set(action.payload.ids);
        const list = state.itemsByResource[action.payload.resource] || [];
        state.itemsByResource[action.payload.resource] = list.filter(
          (entry) => !idSet.has(entry._id),
        );
        state.successMessage = action.payload.message;
      })
      .addCase(bulkDeleteAdminItems.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createAdminUser.pending, (state) => {
        state.userSaving = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createAdminUser.fulfilled, (state, action) => {
        state.userSaving = false;
        state.users = [action.payload.user, ...state.users];
        state.successMessage = action.payload.message;
      })
      .addCase(createAdminUser.rejected, (state, action) => {
        state.userSaving = false;
        state.error = action.payload;
      })
      .addCase(updateAdminUser.pending, (state) => {
        state.userSaving = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateAdminUser.fulfilled, (state, action) => {
        state.userSaving = false;
        state.users = state.users.map((u) =>
          u._id === action.payload.user._id ? action.payload.user : u,
        );
        state.successMessage = action.payload.message;
      })
      .addCase(updateAdminUser.rejected, (state, action) => {
        state.userSaving = false;
        state.error = action.payload;
      })
      .addCase(toggleAdminUserStatus.pending, (state) => {
        state.userSaving = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(toggleAdminUserStatus.fulfilled, (state, action) => {
        state.userSaving = false;
        state.users = state.users.map((u) =>
          u._id === action.payload.user._id ? action.payload.user : u,
        );
        state.successMessage = action.payload.message;
      })
      .addCase(toggleAdminUserStatus.rejected, (state, action) => {
        state.userSaving = false;
        state.error = action.payload;
      })
      .addCase(deleteAdminUser.pending, (state) => {
        state.userSaving = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(deleteAdminUser.fulfilled, (state, action) => {
        state.userSaving = false;
        state.users = state.users.filter((u) => u._id !== action.payload.id);
        state.successMessage = action.payload.message;
      })
      .addCase(deleteAdminUser.rejected, (state, action) => {
        state.userSaving = false;
        state.error = action.payload;
      })
      .addCase(fetchAuditLogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAuditLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.auditLogs = action.payload;
      })
      .addCase(fetchAuditLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAdminFeedback } = adminSlice.actions;

export const selectAdminState = (state) => state.admin;
export const selectAdminItems = (resource) => (state) =>
  state.admin.itemsByResource[resource] || [];
export const selectAdminUsers = (state) => state.admin.users || [];
export const selectAuditLogs = (state) => state.admin.auditLogs || [];

export default adminSlice.reducer;
