import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";

const emptyBuckets = () => ({
  "job-titles": [],
  "pay-grades": [],
  "employment-statuses": [],
  departments: [],
  locations: [],
});

export const fetchAdminResource = createAsyncThunk(
  "admin/fetchResource",
  async (resource, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get(`/admin/${resource}`);
      return { resource, items: data.data || [] };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || `Failed to load ${resource}`,
      );
    }
  },
);

export const createAdminItem = createAsyncThunk(
  "admin/createItem",
  async ({ resource, payload }, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.post(`/admin/${resource}`, payload);
      return { resource, item: data.data, message: data.message };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || `Failed to create ${resource} entry`,
      );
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
      return { resource, item: data.data, message: data.message };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || `Failed to update ${resource} entry`,
      );
    }
  },
);

export const deleteAdminItem = createAsyncThunk(
  "admin/deleteItem",
  async ({ resource, id }, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.delete(`/admin/${resource}/${id}`);
      return { resource, id: data.deletedId || id, message: data.message };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || `Failed to delete ${resource} entry`,
      );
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
      return { resource, ids, message: data.message };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          `Failed to bulk delete ${resource} entries`,
      );
    }
  },
);

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    itemsByResource: emptyBuckets(),
    loading: false,
    submitting: false,
    error: null,
    notice: null,
  },
  reducers: {
    clearAdminFeedback: (state) => {
      state.error = null;
      state.notice = null;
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
        state.submitting = true;
        state.error = null;
        state.notice = null;
      })
      .addCase(createAdminItem.fulfilled, (state, action) => {
        state.submitting = false;
        state.itemsByResource[action.payload.resource].unshift(
          action.payload.item,
        );
        state.notice = action.payload.message || "Saved successfully";
      })
      .addCase(createAdminItem.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })

      .addCase(updateAdminItem.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.notice = null;
      })
      .addCase(updateAdminItem.fulfilled, (state, action) => {
        state.submitting = false;
        const list = state.itemsByResource[action.payload.resource];
        const idx = list.findIndex(
          (row) => row._id === action.payload.item._id,
        );
        if (idx !== -1) {
          list[idx] = action.payload.item;
        }
        state.notice = action.payload.message || "Updated successfully";
      })
      .addCase(updateAdminItem.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })

      .addCase(deleteAdminItem.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.notice = null;
      })
      .addCase(deleteAdminItem.fulfilled, (state, action) => {
        state.submitting = false;
        state.itemsByResource[action.payload.resource] = state.itemsByResource[
          action.payload.resource
        ].filter((row) => row._id !== action.payload.id);
        state.notice = action.payload.message || "Deleted successfully";
      })
      .addCase(deleteAdminItem.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })

      .addCase(bulkDeleteAdminItems.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.notice = null;
      })
      .addCase(bulkDeleteAdminItems.fulfilled, (state, action) => {
        state.submitting = false;
        const removedSet = new Set(action.payload.ids);
        state.itemsByResource[action.payload.resource] = state.itemsByResource[
          action.payload.resource
        ].filter((row) => !removedSet.has(row._id));
        state.notice = action.payload.message || "Selected items deleted";
      })
      .addCase(bulkDeleteAdminItems.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      });
  },
});

export const { clearAdminFeedback } = adminSlice.actions;
export const selectAdminState = (state) => state.admin;
export const selectResourceItems = (resource) => (state) =>
  state.admin.itemsByResource[resource] || [];

export default adminSlice.reducer;
