import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// QueryClient: المسؤول عن تخزين البيانات (cache) وإدارة الطلبات
// QueryClientProvider: بيوصّله لكل المكونات يلي جواه
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App.jsx";
import "./index.css";

// مننشئه مرة وحدة برا المكونات، مشان ما ينعمل من جديد مع كل render
const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* متل BlocProvider بفلاتر: كل يلي تحته بيقدر يستخدمه */}
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
);