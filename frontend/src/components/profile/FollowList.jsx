import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Users } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { followUser, unfollowUser } from "../../services/user.service";
import Avatar from "../common/Avatar";
import EmptyState from "../common/EmptyState";
import Modal from "../common/Modal";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Build an initial Set of IDs that the auth user is already following.
 * authUser.following may contain either plain ObjectId strings or populated
 * objects — normalise to string in both cases.
 */
const buildFollowingSet = (following = []) =>
  new Set(following.map((f) => (typeof f === "object" ? f._id : f)?.toString()));

// ---------------------------------------------------------------------------
// FollowRow
// ---------------------------------------------------------------------------

const FollowRow = ({ user, authUser, onClose }) => {
  const isSelf = authUser?._id?.toString() === user._id?.toString();

  const [isFollowing, setIsFollowing] = useState(() => {
    if (isSelf || !authUser?.following) return false;
    return buildFollowingSet(authUser.following).has(user._id?.toString());
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleToggle = async (e) => {
    // Stop the row Link from navigating while the button is being clicked
    e.preventDefault();
    e.stopPropagation();

    if (loading) return;

    const wasFollowing = isFollowing;
    // Optimistic update
    setIsFollowing(!wasFollowing);
    setLoading(true);
    setError("");

    try {
      if (wasFollowing) {
        await unfollowUser(user._id);
      } else {
        await followUser(user._id);
      }
    } catch (err) {
      // Revert on failure
      setIsFollowing(wasFollowing);
      setError(
        err.response?.data?.message || "Action failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <Link
        to={`/profile/${user.username}`}
        onClick={onClose}
        className="flex items-center gap-3 rounded-xl border border-outline-variant/30 bg-surface-container/60 p-3 pr-24 transition hover:border-primary/50 hover:bg-surface-container-high"
      >
        <Avatar src={user.avatar} alt={user.name || user.username} size="md" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-on-surface">
            {user.name || user.username}
          </p>
          <p className="truncate font-mono text-xs text-on-surface-variant">
            @{user.username}
          </p>
        </div>
      </Link>

      {/* Follow / Unfollow button — only for other users */}
      {!isSelf && (
        <button
          type="button"
          onClick={handleToggle}
          disabled={loading}
          className={`absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 cursor-pointer ${
            isFollowing
              ? "border-outline-variant/50 bg-surface-container-high text-on-surface-variant hover:border-error/50 hover:bg-error-container/20 hover:text-error"
              : "border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
          }`}
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : isFollowing ? (
            "Unfollow"
          ) : (
            "Follow"
          )}
        </button>
      )}

      {/* Inline error beneath the row */}
      {error && (
        <p className="mt-0.5 px-3 text-[11px] text-error">{error}</p>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// FollowList (modal)
// ---------------------------------------------------------------------------

const FollowList = ({ isOpen, onClose, title, users = [] }) => {
  const { user: authUser } = useAuth();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      {users.length === 0 ? (
        <EmptyState
          icon={Users}
          title={`No ${title.toLowerCase()} yet`}
          description="Connections will appear here when students start linking up."
          className="border-outline-variant/30 bg-surface-container-high/30 p-8"
        />
      ) : (
        <div className="space-y-2">
          {users.map((user) => (
            <FollowRow
              key={user._id || user.username}
              user={user}
              authUser={authUser}
              onClose={onClose}
            />
          ))}
        </div>
      )}
    </Modal>
  );
};

export default FollowList;
