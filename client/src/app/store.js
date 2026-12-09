import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import uiReducer from "../features/ui/uiSlice";
import adminReducer from "../features/admin/adminSlice";
import employeeReducer from "../features/employees/employeeSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    admin: adminReducer,
    employees: employeeReducer,
  },
});
