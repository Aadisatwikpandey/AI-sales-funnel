import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import CallCenter from "./pages/CallCenter";
import ContentStudio from "./pages/ContentStudio";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/calls" element={<CallCenter />} />
          <Route path="/content" element={<ContentStudio />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;