import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "./Card";
import Badge from "./Badge";
import Avatar from "./Avatar";
import { Flame, Trophy, Calendar, ArrowRight } from "lucide-react";
import { getLeaderboard } from "../../services/leaderboard.service";
import { getTrendingPosts } from "../../services/post.service";

// ---------------------------------------------------------------------------
// Inline skeleton helpers — lightweight, no external dependency needed
// ---------------------------------------------------------------------------
const RowSkeleton = () => (
  <div className="flex items-center gap-3 p-2 animate-pulse">
    <div className="w-4 h-3 bg-surface-container-high rounded" />
    <div className="w-8 h-8 bg-surface-container-high rounded-full shrink-0" />
    <div className="flex-1 space-y-1.5">
      <div className="h-2.5 bg-surface-container-high rounded w-3/4" />
      <div className="h-2 bg-surface-container-high rounded w-1/2" />
    </div>
    <div className="h-5 w-14 bg-surface-container-high rounded-full" />
  </div>
);

const TagSkeleton = () => (
  <div className="flex items-center justify-between p-2 animate-pulse">
    <div className="h-2.5 bg-surface-container-high rounded w-1/3" />
    <div className="h-2 bg-surface-container-high rounded w-1/5" />
  </div>
);

// ---------------------------------------------------------------------------
// Derive trending topics from trending posts by aggregating tag frequency
// ---------------------------------------------------------------------------
const deriveTrendingTopics = (posts, limit = 5) => {
  const tagMap = {};
  posts.forEach((post) => {
    (post.tags || []).forEach((tag) => {
      const normalised = tag.toLowerCase().trim();
      if (normalised) {
        tagMap[normalised] = (tagMap[normalised] || 0) + 1;
      }
    });
  });

  return Object.entries(tagMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag, count]) => ({
      tag,
      count: `${count} ${count === 1 ? "post" : "posts"}`,
    }));
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
const RightSidebar = ({ className = "" }) => {
  const [contributors, setContributors] = useState([]);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [loadingContributors, setLoadingContributors] = useState(true);
  const [loadingTopics, setLoadingTopics] = useState(true);

  // Fetch top contributors from the leaderboard (public endpoint, no auth)
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const fetchContributors = async () => {
      try {
        const res = await getLeaderboard();
        if (!cancelled && res.success) {
          setContributors((res.leaderboard || []).slice(0, 3));
        }
      } catch {
        // Sidebar failure must not crash the app — silent fallback to empty
      } finally {
        if (!cancelled) setLoadingContributors(false);
      }
    };

    fetchContributors();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  // Fetch trending posts and derive topic tags from them
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const fetchTopics = async () => {
      try {
        const res = await getTrendingPosts();
        if (!cancelled && res.success) {
          setTrendingTopics(deriveTrendingTopics(res.posts || []));
        }
      } catch {
        // Silent fallback — sidebar is non-critical
      } finally {
        if (!cancelled) setLoadingTopics(false);
      }
    };

    fetchTopics();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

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
            {loadingTopics ? (
              // Loading skeleton — 4 placeholder rows
              [1, 2, 3, 4].map((i) => <TagSkeleton key={i} />)
            ) : trendingTopics.length > 0 ? (
              trendingTopics.map((item) => (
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
              ))
            ) : (
              <p className="text-[11px] text-on-surface-variant text-center py-2">
                No trending topics yet
              </p>
            )}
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
            {loadingContributors ? (
              // Loading skeleton — 3 placeholder rows
              [1, 2, 3].map((i) => <RowSkeleton key={i} />)
            ) : contributors.length > 0 ? (
              contributors.map((user) => (
                <Link
                  key={user._id}
                  to={`/profile/${user.username}`}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-container-high/60 transition-colors"
                >
                  <div className="text-xs font-black text-amber-400 font-mono w-4 text-center">
                    #{user.position}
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
              ))
            ) : (
              <p className="text-[11px] text-on-surface-variant text-center py-2">
                No contributors yet
              </p>
            )}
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
              Learn More &amp; Register →
            </span>
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default RightSidebar;
