import React from "react";
import { Link } from "react-router-dom";
import { Trophy, Award, Sparkles, FileText, Users, ArrowUpRight } from "lucide-react";
import Avatar from "../common/Avatar";
import Badge from "../common/Badge";
import Button from "../common/Button";

const UserRankBanner = ({ myRankData, user }) => {
  if (!user) {
    return (
      <div className="p-4 sm:p-5 rounded-2xl border border-primary/20 bg-linear-to-r from-primary/10 via-surface-container to-surface-container flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 text-center sm:text-left">
          <div className="p-3 rounded-xl bg-primary/20 text-primary shrink-0 hidden sm:flex">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-headline text-base font-bold text-on-surface">
              Track Your Developer Rank
            </h4>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Sign in to earn community points, level up your developer title, and compete on the leaderboard.
            </p>
          </div>
        </div>
        <Link to="/login" className="shrink-0 w-full sm:w-auto">
          <Button variant="primary" size="sm" fullWidth>
            Sign In to View Rank
          </Button>
        </Link>
      </div>
    );
  }

  if (!myRankData) return null;

  const { position, user: rankUser } = myRankData;
  const isTop50 = position <= 50;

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
    <div className="p-4 sm:p-5 rounded-2xl border border-primary/30 bg-linear-to-r from-primary/10 via-surface-container to-surface-container shadow-lg shadow-primary/5">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* User Identity & Avatar */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative shrink-0">
            <Avatar
              src={rankUser?.avatar || user.avatar}
              alt={rankUser?.name || user.name}
              size="md"
              className="ring-2 ring-primary/40"
            />
            <span className="absolute -bottom-1 -right-1 bg-primary text-slate-950 text-[10px] font-black px-1.5 py-0.2 rounded-full ring-2 ring-surface">
              #{position}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-headline text-base font-bold text-on-surface truncate">
                {rankUser?.name || user.name}
              </h3>
              <Badge
                variant={getRankBadgeVariant(rankUser?.rankTitle)}
                className="text-[11px] hidden sm:inline-flex"
              >
                {rankUser?.rankTitle || "Contributor"}
              </Badge>
            </div>
            <p className="text-xs font-mono text-on-surface-variant">
              @{rankUser?.username || user.username}
            </p>
          </div>
        </div>

        {/* Stats Pill */}
        <div className="flex items-center flex-wrap gap-3 sm:gap-4 text-xs">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-lowest/70 border border-white/5">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-on-surface-variant">Rank:</span>
            <span className="font-mono font-bold text-primary">#{position}</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-lowest/70 border border-white/5">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-on-surface-variant">Points:</span>
            <span className="font-mono font-bold text-on-surface">
              {(rankUser?.points || 0).toLocaleString()}
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-lowest/70 border border-white/5">
            <FileText className="w-3.5 h-3.5 text-primary/70" />
            <span className="text-on-surface-variant">Posts:</span>
            <span className="font-mono font-bold text-on-surface">
              {rankUser?.totalPosts || 0}
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-lowest/70 border border-white/5">
            <Users className="w-3.5 h-3.5 text-primary/70" />
            <span className="text-on-surface-variant">Followers:</span>
            <span className="font-mono font-bold text-on-surface">
              {rankUser?.totalFollowers || 0}
            </span>
          </div>

          <Link
            to={`/profile/${rankUser?.username || user.username}`}
            className="text-xs font-semibold text-primary hover:text-primary-bright flex items-center gap-1 ml-auto"
          >
            <span>My Profile</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Sub-banner status message */}
      <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-xs text-on-surface-variant">
        {isTop50 ? (
          <span className="text-primary font-medium flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            You're currently in the Top 50 developer rankings!
          </span>
        ) : (
          <span>
            You are currently ranked <strong className="text-on-surface">#{position}</strong>. Earn points by creating projects, sharing blogs, and gaining upvotes to enter the Top 50!
          </span>
        )}
      </div>
    </div>
  );
};

export default UserRankBanner;
