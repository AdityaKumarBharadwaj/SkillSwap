/**
 * @file Navbar.jsx
 * @description Main navigation component for the SkillSwap application. 
 * Handles user authentication state display (Login/Logout) and navigation links.
 * @module Components/Navbar
 */

import { Link, useLocation } from "react-router-dom";
import { useContext } from "react";
import AuthContext from "../context/AuthContext";
import { LogOut, User as UserIcon } from "lucide-react";
import logo from "../assets/logo.png";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  return (
    <nav className="sticky top-0 z-50 bg-[#0B0C0E]/85 backdrop-blur-md border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2.5 group">
              <img src={logo} alt="" className="h-9 w-auto object-contain rounded-lg group-hover:opacity-90 transition-opacity" />
              <span className="text-xl font-bold text-zinc-100 tracking-tight">
                SkillSwap
              </span>
            </Link>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === "/profile"
                      ? "bg-zinc-800 text-zinc-100"
                      : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60"
                  }`}
                >
                  <UserIcon size={17} />
                  <span className="hidden sm:inline">Profile</span>
                </Link>
                <div className="hidden md:flex flex-col items-end mx-2">
                  <span className="text-sm font-medium text-zinc-200">{user.name}</span>
                  <span className="text-xs font-medium text-emerald-400">{user.timeCredits} Credits</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-red-400 border border-zinc-800 px-3.5 py-2 rounded-lg transition-colors text-sm font-medium cursor-pointer"
                >
                  <LogOut size={16} />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg text-sm font-medium px-4 py-2 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-zinc-100 hover:bg-white text-zinc-950 px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
