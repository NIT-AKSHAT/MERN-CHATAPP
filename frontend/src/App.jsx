import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@clerk/react";
import ThemeProvider from "./context/ThemeProvider";
import WallpaperProvider from "./context/WallpaperProvider";
import ChatPage from "./pages/ChatPage";
import AuthPage from "./pages/AuthPage";

function App() {
    const { isSignedIn, isLoaded } = useAuth();

    // todo: make this a better component
    if (!isLoaded) return <p>loading...</p>;

    return (
        <ThemeProvider>
            <WallpaperProvider>
                <Routes>
                    <Route
                        path="/"
                        element={
                            isSignedIn ? <ChatPage /> : <Navigate to="/auth" replace />
                        }
                    />

                    <Route
                        path="/auth"
                        element={
                            !isSignedIn ? <AuthPage /> : <Navigate to="/" replace />
                        }
                    />
                </Routes>
            </WallpaperProvider>
        </ThemeProvider>
    );
}

export default App;