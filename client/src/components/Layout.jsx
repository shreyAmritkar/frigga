import { Link, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/useAuth";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen">
      <header className="bg-teal-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/workspaces" className="text-xl font-extrabold">CivicTrack</Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden sm:block">{user?.name}</span>
            <button onClick={signOut} className="flex items-center gap-2 hover:underline">
              <LogOut size={16} /> Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
    </div>
  );
}
