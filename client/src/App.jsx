import "bootstrap/dist/css/bootstrap.min.css";
import { useEffect } from "react";
import { Routes, Route } from "react-router";

import { AuthProvider } from "./context/AuthContext";
import DefaultLayout from "./components/DefaultLayout";
import API from "./services/API.mjs";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import GamePage from "./pages/GamePage";
import ProfilePage from "./pages/ProfilePage";
import NotFound from "./pages/NotFound";

function App() {
  useEffect(() => {
    async function deleteGames() {
      try {
        await API.deleteAllGames();
      } catch (err) {
        console.debug("Error deleting games", err);
      }
    }
    deleteGames();
  }, []);

  return (
    <AuthProvider>
      <Routes>
        <Route element={<DefaultLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/game" element={<GamePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
