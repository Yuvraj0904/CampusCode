import React from "react";
import { Link } from "react-router-dom";
import { FileText, Users, Sparkles } from "lucide-react";
import Avatar from "../common/Avatar";
import Badge from "../common/Badge";

const LeaderboardList = ({ users = [], currentUserId }) => {
  if (!users || users.length === 0) return null;

  const getRankBadgeVariant = (rankTitle) => {
    switch (rankTitle) {
      case "Community Lead":
        return "primary";
      case "Core Contributor":
        return "tertiary";
      case "Active Dev":
        return "verified";
      case "Contributor":
        return "success";
      default:
        return "default";
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-outline-variant/30 bg-surface-container">
      {/* Table Header (hidden on mobile) */}
      <div className="hidden sm:grid sm:grid-cols-[60px_1fr_130px_90px_90px_110px] items-center px-5 py-3 border-b border-outline-variant/20 bg-surface-container-high/40 text-xs font-mono font-semibold uppercase tracking-wider text-on-surface-variant">
        <span>Rank</span>
        <span>Developer</span>
        <span>Title</span>
        <span className="text-center">Posts</span>
        <span className="text-center">Followers</span>
        <span className="text-right">Points</span>
      </div>

      {/* Rows */}
      <div className="divide-y divide-white/5">
        {users.map((user) => {
          const isCurrentUser =
            currentUserId && user._id?.toString() === currentUserId.toString();

          return (
            <div
              key={user._id || user.position}
              className={`flex sm:grid sm:grid-cols-[60px_1fr_130px_90px_90px_110px] items-center justify-between gap-3 px-4 sm:px-5 py-3.5 transition-colors ${
                isCurrentUser
                  ? "bg-primary/10 border-l-4 border-l-primary hover:bg-primary/15"
                  : "hover:bg-surface-container-high/50"
              }`}
            >
              {/* Position */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-sm font-bold text-on-surface-variant w-8">
                  #{user.position}
                </span>
              </div>

              {/* Developer Info */}
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Link
                  to={`/profile/${user.username}`}
                  className="shrink-0 focus:outline-none"
                >
                  <Avatar
                    src={user.avatar}
                    alt={user.name || user.username}
                    size="sm"
                    className="ring-1 ring-outline-variant/30 hover:ring-primary/50 transition-all"
                  />
                </Link>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/profile/${user.username}`}
                      className="font-headline text-sm font-bold text-on-surface hover:text-primary transition-colors truncate"
                    >
                      {user.name || user.username}
                    </Link>
                    {isCurrentUser && (
                      <span className="bg-primary/20 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-primary/30 shrink-0">
                        You
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/profile/${user.username}`}
                    className="font-mono text-xs text-on-surface-variant hover:text-primary transition-colors block truncate"
                  >
                    @{user.username}
                  </Link>

                  {/* Mobile-only rank title badge */}
                  <div className="mt-1 sm:hidden">
                    <Badge
                      variant={getRankBadgeVariant(user.rankTitle)}
                      className="text-[10px] py-0 px-1.5"
                    >
                      {user.rankTitle || "Contributor"}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Desktop Rank Title */}
              <div className="hidden sm:block">
                <Badge
                  variant={getRankBadgeVariant(user.rankTitle)}
                  className="text-xs"
                >
                  {user.rankTitle || "Contributor"}
                </Badge>
              </div>

              {/* Desktop Posts */}
              <div className="hidden sm:flex items-center justify-center gap-1 text-xs text-on-surface-variant font-mono">
                <FileText className="w-3.5 h-3.5 text-primary/60" />
                <span>{user.totalPosts || 0}</span>
              </div>

              {/* Desktop Followers */}
              <div className="hidden sm:flex items-center justify-center gap-1 text-xs text-on-surface-variant font-mono">
                <Users className="w-3.5 h-3.5 text-primary/60" />
                <span>{user.totalFollowers || 0}</span>
              </div>

              {/* Points */}
              <div className="flex items-center justify-end gap-1.5 shrink-0 text-right">
                <Sparkles className="w-3.5 h-3.5 text-primary sm:hidden" />
                <span className="font-headline text-sm sm:text-base font-bold text-primary">
                  {(user.points || 0).toLocaleString()}
                </span>
                <span className="text-xs font-mono text-on-surface-variant hidden sm:inline">
                  pts
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LeaderboardList;
