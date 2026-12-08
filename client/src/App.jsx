
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import {
  ReadingListProvider,
} from "./context/ReadingListContext.jsx";

import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ReadingListPage from "./pages/ReadingListPage.jsx";
import SpaceBookingPage from "./pages/SpaceBookingPage.jsx";

function AppRoutes() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={<HomePage />}
        />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        <Route
          path="/reading-list"
          element={<ReadingListPage />}
        />

        <Route
          path="/space-booking"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>

      <footer className="site-footer">
        <div className="shell">
          <span>STACKS.</span>
          <span>Made for curious minds.</span>
        </div>
      </footer>
    </>
  );
}

export default function App() {
  return (
    <ReadingListProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ReadingListProvider>
  );
}
