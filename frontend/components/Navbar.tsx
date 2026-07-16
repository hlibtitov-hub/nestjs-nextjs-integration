"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { LogOut, Code2 } from "lucide-react";
import axios from "axios";
import { logout } from "@/store/authSlice";

export default function Navbar() {
  const router = useRouter();
  const dispatch = useDispatch();
  const handleLogout = async () => {
    await axios.post("/api/auth/logout");
    dispatch(logout());
    router.push("/sign-in");
  };

  return (
    <header className="bg-indigo-950 text-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/dashboard/challenges" className="flex items-center gap-2 font-bold text-white">
            <Code2 className="w-5 h-5 text-blue-400" />
            Managers App
          </Link>
          <nav>
            <Link href="/dashboard/challenges"
              className="text-sm text-indigo-200 hover:text-white px-3 py-1.5 rounded-lg hover:bg-indigo-800 transition">
              Challenges
            </Link>
          </nav>
        </div>
        <button onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-indigo-200 hover:text-white hover:bg-indigo-800 px-3 py-1.5 rounded-lg transition">
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </header>
  );
}
