import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./index.css";

import { store } from "./app/store.js";
import { setUnauthorizedHandler } from "./api/axiosClient.js";
import { logout } from "./features/auth/authSlice.js";
import App from "./App.jsx";

// Connect Axios 401 interceptor directly to Redux store
setUnauthorizedHandler(() => {
  store.dispatch(logout());
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
