import React, { useEffect, useState } from "react";
import { Trophy, RefreshCw, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getLeaderboard, getMyRank } from "../services/leaderboard.service";
import Podium from "../components/leaderboard/Podium";
import LeaderboardList from "../components/leaderboard/LeaderboardList";
import UserRankBanner from "../components/leaderboard/UserRankBanner";
import EmptyState from "../components/common/EmptyState";

const Leaderboard = () => {
  const { user } = useAuth();

  const [leaderboard, setLeaderboard] = useState([]);
  const [myRankData, setMyRankData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Fetch the public leaderboard once on mount or manual refresh
  const fetchLeaderboard = async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError("");

    try {
      const res = await getLeaderboard();
      if (res.success) {
        setLeaderboard(res.leaderboard || []);
      } else {
        setError(res.message || "Failed to load leaderboard data.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load leaderboard. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch current user rank if authenticated
  const fetchUserRank = async () => {
    if (!user?._id) {
      setMyRankData(null);
      return;
    }

    try {
      const res = await getMyRank();
      if (res.success) {
        setMyRankData(res);
      }
    } catch (err) {
      console.error("Failed to load user rank:", err);
    }
  };

  // Initial load: Fetch public leaderboard once on mount
  useEffect(() => {
    fetchLeaderboard();
  }, []);

  // Fetch user rank whenever auth user ID resolves/changes
  useEffect(() => {
    if (user?._id) {
      fetchUserRank();
    } else {
      setMyRankData(null);
    }
  }, [user?._id]);

  // Manual refresh handler
  const handleRefresh = async () => {
    await fetchLeaderboard(true);
    if (user?._id) {
      await fetchUserRank();
    }
  };

  // Top 3 users for the podium
  const topThree = leaderboard.slice(0, 3);
  // Remaining users (positions 4 to 50)
  const remainingUsers = leaderboard.slice(3);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
              CampusCode
            </p>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Trophy className="w-3 h-3" /> Season Rankings
            </span>
          </div>

          <h1 className="font-headline text-3xl sm:text-4xl font-bold text-on-surface mt-1">
            Leaderboard
          </h1>

          <p className="mt-1 text-sm text-on-surface-variant max-w-2xl">
            Celebrating the most active student developers on CampusCode. Points are earned through sharing projects, writing technical blogs, and receiving peer appreciation.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || refreshing}
            className="flex items-center gap-2 rounded-xl border border-outline-variant/40 bg-surface-container px-3.5 py-2 text-xs font-semibold text-on-surface-variant hover:border-primary/50 hover:text-on-surface transition disabled:opacity-50 cursor-pointer"
            title="Refresh leaderboard"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-primary" : ""}`}
            />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton State */}
      {loading && (
        <div className="space-y-6 animate-pulse">
          {/* User Rank Banner Skeleton */}
          <div className="h-24 rounded-2xl bg-surface-container border border-white/5" />

          {/* Podium Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
            <div className="h-64 rounded-2xl bg-surface-container border border-white/5" />
            <div className="h-72 rounded-2xl bg-surface-container border border-white/5 sm:-translate-y-4" />
            <div className="h-64 rounded-2xl bg-surface-container border border-white/5" />
          </div>

          {/* List Skeleton */}
          <div className="space-y-2 pt-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-14 rounded-xl bg-surface-container border border-white/5"
              />
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex items-start gap-3 rounded-2xl border border-error/30 bg-error-container/20 p-5 text-sm text-error">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-2">
            <p className="font-semibold">{error}</p>
            <button
              type="button"
              onClick={() => handleRefresh()}
              className="px-3.5 py-1.5 rounded-lg bg-error-container text-error text-xs font-semibold border border-error/40 hover:bg-error/20 transition cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && leaderboard.length === 0 && (
        <EmptyState
          icon={Trophy}
          title="No Ranked Developers Yet"
          description="Be the first developer to earn community points by creating posts, showcasing projects, and getting peer reactions!"
        />
      )}

      {/* Main Leaderboard Content */}
      {!loading && !error && leaderboard.length > 0 && (
        <div className="space-y-8">
          {/* Authenticated Current User Rank Banner */}
          <UserRankBanner myRankData={myRankData} user={user} />

          {/* Top 3 Podium Section */}
          {topThree.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
                    Top Achievers
                  </p>
                  <h2 className="font-headline text-xl sm:text-2xl font-bold text-on-surface">
                    Podium Finishers
                  </h2>
                </div>
              </div>

              <Podium topUsers={topThree} currentUserId={user?._id} />
            </section>
          )}

          {/* Remaining Rankings (4–50) */}
          {remainingUsers.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
                    Full Standings
                  </p>
                  <h2 className="font-headline text-xl sm:text-2xl font-bold text-on-surface">
                    Rankings 4 – 50
                  </h2>
                </div>
                <span className="text-xs font-mono text-on-surface-variant">
                  {leaderboard.length} Developers Ranked
                </span>
              </div>

              <LeaderboardList
                users={remainingUsers}
                currentUserId={user?._id}
              />
            </section>
          )}

          {/* If there were only 1 or 2 users total, render list of all */}
          {topThree.length > 0 && remainingUsers.length === 0 && topThree.length < 3 && (
            <section className="space-y-4">
              <LeaderboardList
                users={leaderboard}
                currentUserId={user?._id}
              />
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
