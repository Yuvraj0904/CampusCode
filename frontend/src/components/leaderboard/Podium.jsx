import React from "react";
import { Link } from "react-router-dom";
import { Crown, Trophy, Medal, Sparkles, FileText, Users } from "lucide-react";
import Avatar from "../common/Avatar";
import Badge from "../common/Badge";

const Podium = ({ topUsers = [], currentUserId }) => {
  if (!topUsers || topUsers.length === 0) return null;

  const first = topUsers[0];
  const second = topUsers[1];
  const third = topUsers[2];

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

  const renderPodiumCard = (user, position) => {
    if (!user) return null;

    const isFirst = position === 1;
    const isSecond = position === 2;
    const isThird = position === 3;
    const isCurrentUser = currentUserId && user._id?.toString() === currentUserId.toString();

    // Visual styles for 1st, 2nd, 3rd
    const podiumStyles = isFirst
      ? {
          cardBg: "bg-linear-to-b from-amber-500/10 via-surface-container to-surface-container",
          borderColor: isCurrentUser ? "border-primary ring-2 ring-primary/30" : "border-amber-500/40 hover:border-amber-400/60",
          rankBadgeBg: "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30",
          accentText: "text-amber-400",
          icon: Crown,
          order: "order-1 sm:order-2",
          translate: "sm:-translate-y-4",
          avatarSize: "lg",
          label: "1st Place",
        }
      : isSecond
      ? {
          cardBg: "bg-linear-to-b from-slate-400/10 via-surface-container to-surface-container",
          borderColor: isCurrentUser ? "border-primary ring-2 ring-primary/30" : "border-slate-400/30 hover:border-slate-300/50",
          rankBadgeBg: "bg-slate-300 text-slate-950 shadow-md shadow-slate-400/20",
          accentText: "text-slate-300",
          icon: Medal,
          order: "order-2 sm:order-1",
          translate: "sm:translate-y-0",
          avatarSize: "md",
          label: "2nd Place",
        }
      : {
          cardBg: "bg-linear-to-b from-amber-700/10 via-surface-container to-surface-container",
          borderColor: isCurrentUser ? "border-primary ring-2 ring-primary/30" : "border-amber-700/30 hover:border-amber-600/50",
          rankBadgeBg: "bg-amber-700 text-amber-100 shadow-md shadow-amber-700/20",
          accentText: "text-amber-600",
          icon: Trophy,
          order: "order-3 sm:order-3",
          translate: "sm:translate-y-2",
          avatarSize: "md",
          label: "3rd Place",
        };

    const Icon = podiumStyles.icon;

    return (
      <div
        key={user._id || position}
        className={`relative flex flex-col items-center text-center p-5 rounded-2xl border transition-all duration-200 ${podiumStyles.cardBg} ${podiumStyles.borderColor} ${podiumStyles.order} ${podiumStyles.translate} flex-1 min-w-[240px] max-w-sm sm:max-w-none`}
      >
        {/* Crown / Trophy icon for #1 */}
        <div className="absolute -top-3.5 flex items-center justify-center">
          <div
            className={`flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold font-mono uppercase tracking-wider ${podiumStyles.rankBadgeBg}`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>#{position}</span>
          </div>
        </div>

        {/* Avatar with click to profile */}
        <div className="mt-4 mb-3 relative group">
          <Link
            to={`/profile/${user.username}`}
            className="block rounded-full focus:outline-none focus:ring-2 focus:ring-primary/50"
            title={`View ${user.name}'s profile`}
          >
            <Avatar
              src={user.avatar}
              alt={user.name || user.username}
              size={podiumStyles.avatarSize}
              className="ring-4 ring-surface-highest/60 group-hover:ring-primary/50 transition-all"
            />
          </Link>
          {isCurrentUser && (
            <span className="absolute -bottom-1 -right-1 bg-primary text-slate-950 text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ring-2 ring-surface">
              You
            </span>
          )}
        </div>

        {/* User Info */}
        <Link
          to={`/profile/${user.username}`}
          className="group focus:outline-none"
        >
          <h3 className="font-headline text-base font-bold text-on-surface group-hover:text-primary transition-colors truncate max-w-[180px]">
            {user.name || user.username}
          </h3>
          <p className="text-xs font-mono text-on-surface-variant truncate max-w-[180px]">
            @{user.username}
          </p>
        </Link>

        {/* Rank Title */}
        <div className="mt-2.5">
          <Badge variant={getRankBadgeVariant(user.rankTitle)} className="text-[11px]">
            {user.rankTitle || "Contributor"}
          </Badge>
        </div>

        {/* Points Display */}
        <div className="mt-3.5 w-full py-2 px-3 rounded-xl bg-surface-lowest/70 border border-white/5 flex items-center justify-center gap-1.5">
          <Sparkles className={`w-4 h-4 ${podiumStyles.accentText}`} />
          <span className="font-headline text-lg font-black text-on-surface">
            {(user.points || 0).toLocaleString()}
          </span>
          <span className="text-xs font-mono text-on-surface-variant">pts</span>
        </div>

        {/* User stats */}
        <div className="mt-3 grid grid-cols-2 gap-2 w-full text-center text-xs text-on-surface-variant/80 pt-2 border-t border-white/5">
          <div className="flex items-center justify-center gap-1">
            <FileText className="w-3.5 h-3.5 text-primary/70" />
            <span>{user.totalPosts || 0} posts</span>
          </div>
          <div className="flex items-center justify-center gap-1">
            <Users className="w-3.5 h-3.5 text-primary/70" />
            <span>{user.totalFollowers || 0} followers</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row items-center sm:items-end justify-center gap-4 sm:gap-4 pt-4 pb-2">
        {second && renderPodiumCard(second, 2)}
        {first && renderPodiumCard(first, 1)}
        {third && renderPodiumCard(third, 3)}
      </div>
    </div>
  );
};

export default Podium;
