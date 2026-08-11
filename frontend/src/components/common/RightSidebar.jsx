import React from "react";
import { Link } from "react-router-dom";
import Card from "./Card";
import Badge from "./Badge";
import Avatar from "./Avatar";
import { Flame, Trophy, Calendar, ArrowRight } from "lucide-react";

const RightSidebar = ({ className = "" }) => {
  // Sample visual preview placeholders (matching Stitch design aesthetics)
  const trendingTopics = [
    { tag: "react", count: "128 posts" },
    { tag: "fullstack", count: "94 posts" },
    { tag: "ai", count: "76 posts" },
    { tag: "web3", count: "52 posts" },
  ];

  const topContributors = [
    { rank: 1, name: "Alex Chen", username: "alex_dev", points: 1420, avatar: "" },
    { rank: 2, name: "Sarah Jenkins", username: "sarah_codes", points: 1180, avatar: "" },
    { rank: 3, name: "Devon Lane", username: "dlane", points: 950, avatar: "" },
  ];

  return (
    <aside
      className={`hidden xl:block fixed right-0 top-0 h-screen w-75 bg-surface-container-lowest border-l border-white/5 p-5 pt-20 overflow-y-auto custom-scrollbar z-20 ${className}`}
    >
      <div className="space-y-6">
        {/* Trending Tags Widget */}
        <Card hoverable={false} className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold font-headline uppercase tracking-wider text-on-surface flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-400" />
              Trending Topics
            </h4>
            <Link
              to="/explore"
              className="text-[11px] text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="space-y-2">
            {trendingTopics.map((item) => (
              <Link
                key={item.tag}
                to={`/explore?tag=${item.tag}`}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-surface-container-high/60 transition-colors"
              >
                <span className="text-xs font-mono font-medium text-on-surface">
                  #{item.tag}
                </span>
                <span className="text-[10px] text-on-surface-variant">
                  {item.count}
                </span>
              </Link>
            ))}
          </div>
        </Card>

        {/* Leaderboard Top Preview */}
        <Card hoverable={false} className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold font-headline uppercase tracking-wider text-on-surface flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-400" />
              Top Contributors
            </h4>
            <Link
              to="/leaderboard"
              className="text-[11px] text-primary hover:underline flex items-center gap-1"
            >
              Leaderboard <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {topContributors.map((user) => (
              <Link
                key={user.username}
                to={`/profile/${user.username}`}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-container-high/60 transition-colors"
              >
                <div className="text-xs font-black text-amber-400 font-mono w-4 text-center">
                  #{user.rank}
                </div>
                <Avatar src={user.avatar} alt={user.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-on-surface truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-on-surface-variant font-mono">
                    @{user.username}
                  </p>
                </div>
                <Badge variant="primary" className="text-[10px]">
                  {user.points} pts
                </Badge>
              </Link>
            ))}
          </div>
        </Card>

        {/* Campus Hackathons Banner */}
        <div className="p-4 bg-linear-to-br from-indigo-900/40 via-surface-container to-slate-900 border border-indigo-500/30 rounded-xl space-y-3 relative overflow-hidden">
          <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold">
            <Calendar className="w-4 h-4 text-sky-400" />
            <span>Upcoming Hackathon</span>
          </div>
          <div>
            <h5 className="text-sm font-bold text-white font-headline">
              CampusCode Winter Hack '26
            </h5>
            <p className="text-[11px] text-slate-300 mt-1">
              Build open-source projects, collaborate with peers, and win
              prizes.
            </p>
          </div>
          <Link to="/explore" className="inline-block">
            <span className="text-xs font-semibold text-sky-300 hover:text-sky-200 underline">
              Learn More & Register →
            </span>
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default RightSidebar;
