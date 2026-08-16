import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Search, UserRound, X } from "lucide-react";

import { searchUsers } from "../../services/user.service";
import Avatar from "./Avatar";

const SearchBar = ({ placeholder = "Search posts, projects, users...", onSearch, className = "" }) => {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userSearchError, setUserSearchError] = useState("");
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    const trimmed = query.trim();

    if (trimmed.length < 2) {
      setUsers([]);
      setUserSearchError("");
      setLoadingUsers(false);
      return;
    }

    let active = true;
    const timeoutId = window.setTimeout(async () => {
      try {
        setLoadingUsers(true);
        setUserSearchError("");

        const response = await searchUsers(trimmed);

        if (!active) return;

        if (response.success) {
          setUsers(response.users || []);
          setOpen(true);
        } else {
          setUserSearchError(response.message || "Unable to search users.");
        }
      } catch (err) {
        if (!active) return;
        setUserSearchError(
          err.response?.data?.message || "Unable to search users.",
        );
      } finally {
        if (active) setLoadingUsers(false);
      }
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [query]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(query);
    setOpen(false);
  };

  const handleClear = () => {
    setQuery("");
    setUsers([]);
    setUserSearchError("");
    setOpen(false);
    if (onSearch) onSearch("");
  };

  return (
    <form
      ref={rootRef}
      onSubmit={handleSubmit}
      className={`relative w-full ${className}`}
    >
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          if (query.trim().length >= 2) setOpen(true);
        }}
        placeholder={placeholder}
        className="w-full bg-surface-container-high/80 border border-outline-variant/40 hover:border-outline-variant focus:border-primary rounded-full pl-9 pr-8 py-2 text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-1 focus:ring-primary transition-all"
      />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-0.5 rounded-full"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container shadow-2xl shadow-black/30">
          <div className="border-b border-outline-variant/30 px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
              Users
            </p>
          </div>

          {loadingUsers ? (
            <div className="px-3 py-3 text-xs text-on-surface-variant">
              Searching users...
            </div>
          ) : userSearchError ? (
            <div className="px-3 py-3 text-xs text-error">{userSearchError}</div>
          ) : users.length > 0 ? (
            <div className="max-h-72 overflow-y-auto py-1">
              {users.slice(0, 6).map((user) => (
                <Link
                  key={user._id || user.username}
                  to={`/profile/${user.username}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 transition hover:bg-surface-container-high"
                >
                  <Avatar src={user.avatar} alt={user.name || user.username} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-on-surface">
                      {user.name || user.username}
                    </p>
                    <p className="truncate font-mono text-[11px] text-on-surface-variant">
                      @{user.username}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-3 text-xs text-on-surface-variant">
              <UserRound className="h-4 w-4" />
              No users found
            </div>
          )}

          <button
            type="submit"
            className="block w-full border-t border-outline-variant/30 px-3 py-2 text-left text-xs font-medium text-primary transition hover:bg-primary/10"
          >
            Search posts for "{query.trim()}"
          </button>
        </div>
      )}
    </form>
  );
};

export default SearchBar;
