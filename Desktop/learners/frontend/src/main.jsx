import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import AppWrapper from "./App"; // if your App exports AppWrapper (see earlier)
import { AuthProvider } from "./contexts/AuthContext";
import "./index.css"; 
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <AppWrapper />
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
