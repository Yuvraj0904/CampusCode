import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import SearchBar from "./SearchBar";
import Avatar from "./Avatar";
import Dropdown, { DropdownItem } from "./Dropdown";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import api from "../../services/api";
import {
  Bell,
  Menu,
  X,
  User,
  Settings,
  LogOut,
  ShieldAlert,
  PlusSquare,
} from "lucide-react";

const Header = ({ onToggleMobileMenu, isMobileMenuOpen, onCreatePostClick }) => {
  const { user, setUser } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      navigate("/login");
    } catch (error) {
      setUser(null);
      navigate("/login");
    }
  };

  const handleSearch = (query) => {
    if (query.trim()) {
      navigate(`/explore?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-surface-container-lowest/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Mobile menu toggle & brand */}
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <Logo size="sm" />
        </div>

        {/* Desktop Search */}
        <div className="hidden sm:flex flex-1 max-w-md">
          <SearchBar onSearch={handleSearch} placeholder="Search CampusCode projects, users, posts..." />
        </div>

        {/* Actions & User Controls */}
        <div className="flex items-center gap-3">
          {/* Quick Create Post (mobile/tablet) */}
          <button
            type="button"
            onClick={onCreatePostClick}
            className="sm:hidden p-2 text-primary hover:bg-primary/10 rounded-full"
          >
            <PlusSquare className="w-5 h-5" />
          </button>

          {/* Notifications Link */}
          <Link
            to="/notifications"
            className="relative p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-full transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-indigo-500 text-white text-[10px] font-bold px-1 ring-2 ring-background">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>

          {/* User Menu Dropdown */}
          {user ? (
            <Dropdown
              trigger={
                <button className="flex items-center gap-2 p-1 rounded-full hover:bg-surface-container-high transition-colors">
                  <Avatar src={user.avatar} alt={user.name} size="sm" />
                </button>
              }
            >
              <div className="px-4 py-3 border-b border-outline-variant/30">
                <p className="text-xs font-bold text-on-surface truncate">{user.name}</p>
                <p className="text-[11px] text-on-surface-variant font-mono truncate">@{user.username}</p>
              </div>
              <DropdownItem icon={User} onClick={() => navigate(`/profile/${user.username}`)}>
                Profile
              </DropdownItem>
              <DropdownItem icon={Settings} onClick={() => navigate("/settings")}>
                Settings
              </DropdownItem>
              {user.role === "admin" && (
                <DropdownItem icon={ShieldAlert} onClick={() => navigate("/admin/dashboard")}>
                  Admin Panel
                </DropdownItem>
              )}
              <div className="border-t border-outline-variant/30 mt-1">
                <DropdownItem icon={LogOut} danger onClick={handleLogout}>
                  Log Out
                </DropdownItem>
              </div>
            </Dropdown>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <button className="px-3.5 py-1.5 text-xs font-semibold text-on-surface hover:text-primary transition-colors">
                  Log In
                </button>
              </Link>
              <Link to="/register">
                <button className="px-3.5 py-1.5 text-xs font-semibold bg-primary text-slate-950 rounded-lg hover:bg-primary-bright shadow-sm transition-all">
                  Sign Up
                </button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search bar row */}
      <div className="sm:hidden px-4 pb-3">
        <SearchBar onSearch={handleSearch} placeholder="Search..." />
      </div>
    </header>
  );
};

export default Header;
