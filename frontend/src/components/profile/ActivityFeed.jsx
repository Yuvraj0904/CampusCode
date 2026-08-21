import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ChevronDown,
  FilePlus2,
  Heart,
  MessageSquare,
  Zap,
} from "lucide-react";
import { getUserActivity } from "../../services/user.service";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** How many activity rows to show per page (client-side slicing). */
const PAGE_SIZE = 10;

/**
 * Maps the backend `action` string to a human-readable label and an icon.
 * Any unknown action falls back gracefully so the UI never crashes.
 */
const ACTION_META = {
  CREATE_POST: {
    label: "Created a post",
    icon: FilePlus2,
    colorClass: "text-primary bg-primary/10",
  },
  RECEIVE_LIKE: {
    label: "Post received a like",
    icon: Heart,
    colorClass: "text-rose-400 bg-rose-500/10",
  },
  RECEIVE_COMMENT: {
    label: "Post received a comment",
    icon: MessageSquare,
    colorClass: "text-sky-400 bg-sky-500/10",
  },
};

const DEFAULT_META = {
  label: "Points earned",
  icon: Zap,
  colorClass: "text-amber-400 bg-amber-500/10",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Returns a friendly relative-time string without relying on external deps.
 */
const relativeTime = (isoString) => {
  if (!isoString) return "";
  const diffSeconds = Math.round((new Date(isoString).getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSeconds);

  if (abs < 60) return "just now";
  if (abs < 3600) {
    const m = Math.round(abs / 60);
    return `${m} minute${m !== 1 ? "s" : ""} ago`;
  }
  if (abs < 86400) {
    const h = Math.round(abs / 3600);
    return `${h} hour${h !== 1 ? "s" : ""} ago`;
  }
  if (abs < 2592000) {
    const d = Math.round(abs / 86400);
    return `${d} day${d !== 1 ? "s" : ""} ago`;
  }
  return new Date(isoString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/** Animated skeleton row — mirrors the real row layout. */
const ActivityRowSkeleton = () => (
  <div className="flex items-start gap-3 py-3 animate-pulse">
    <div className="mt-0.5 h-8 w-8 shrink-0 rounded-full bg-surface-container-high" />
    <div className="flex-1 space-y-2">
      <div className="h-3 w-2/5 rounded bg-surface-container-high" />
      <div className="h-2.5 w-1/3 rounded bg-surface-container-high" />
    </div>
    <div className="h-5 w-12 shrink-0 rounded-full bg-surface-container-high" />
  </div>
);

/** A single rendered activity row. */
const ActivityRow = ({ activity }) => {
  const meta = ACTION_META[activity.action] ?? DEFAULT_META;
  const Icon = meta.icon;
  const isPositive = activity.points >= 0;

  // referenceId is null OR a populated object { _id, title, content }
  const ref = activity.referenceId;
  const refTitle =
    ref?.title ||
    (ref?.content
      ? ref.content.slice(0, 60) + (ref.content.length > 60 ? "\u2026" : "")
      : null);

  return (
    <div className="flex items-start gap-3 py-3 border-b border-outline-variant/20 last:border-0">
      {/* Action icon */}
      <div
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${meta.colorClass}`}
      >
        <Icon className="h-3.5 w-3.5" />
      </div>

      {/* Description */}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-on-surface leading-snug">
          {meta.label}
        </p>
        {refTitle && (
          <p className="mt-0.5 truncate text-xs text-on-surface-variant">
            {ref?._id ? (
              <Link
                to={`/posts/${ref._id}`}
                className="hover:text-primary hover:underline transition-colors"
              >
                {refTitle}
              </Link>
            ) : (
              refTitle
            )}
          </p>
        )}
        <p className="mt-1 text-[11px] text-on-surface-variant/70 font-mono">
          {relativeTime(activity.createdAt)}
        </p>
      </div>

      {/* Points pill */}
      <span
        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold font-mono tabular-nums ${
          isPositive
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
            : "border-error/30 bg-error-container/20 text-error"
        }`}
      >
        {isPositive ? "+" : ""}
        {activity.points}
      </span>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

/**
 * ActivityFeed
 *
 * Fetches the authenticated user's point history from the existing
 * GET /api/users/activity endpoint (protected — only works for own profile).
 *
 * The backend returns ALL records in one response (no pagination params),
 * so pagination is implemented client-side: PAGE_SIZE rows are revealed
 * at a time via a "Show more" button, avoiding redundant network requests.
 *
 * Props:
 *   totalPoints {number} — current points total from the profile data,
 *                          displayed as a summary badge in the header.
 */
const ActivityFeed = ({ totalPoints }) => {
  const [activities, setActivities] = useState([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Monotonic counter to discard stale responses — same pattern as Profile.jsx
  const fetchIdRef = useRef(0);

  const fetchActivity = useCallback(async () => {
    const fetchId = ++fetchIdRef.current;
    setLoading(true);
    setError("");

    try {
      const res = await getUserActivity();
      if (fetchId !== fetchIdRef.current) return; // stale — discard

      if (res.success) {
        setActivities(res.activities || []);
        setVisibleCount(PAGE_SIZE); // reset on refetch
      } else {
        setError(res.message || "Unable to load activity.");
      }
    } catch (err) {
      if (fetchId !== fetchIdRef.current) return;
      if (
        err.name === "CanceledError" ||
        err.code === "ERR_CANCELED" ||
        err.name === "AbortError"
      ) {
        return;
      }
      setError(
        err.response?.data?.message || "Unable to load activity. Please try again."
      );
    } finally {
      if (fetchId === fetchIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivity();
    // Cleanup: bump fetchId so any in-flight response is discarded after unmount
    return () => {
      fetchIdRef.current += 1;
    };
  }, [fetchActivity]);

  const visibleActivities = activities.slice(0, visibleCount);
  const hasMore = visibleCount < activities.length;
  const remaining = activities.length - visibleCount;

  return (
    <section className="rounded-2xl border border-outline-variant/40 bg-surface-container">
      {/* Section header */}
      <div className="flex items-center justify-between border-b border-outline-variant/30 px-5 py-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          <h2 className="font-headline text-base font-bold text-on-surface">
            Activity &amp; Points
          </h2>
        </div>
        {/* Points total summary from profile data */}
        {!loading && !error && typeof totalPoints === "number" && (
          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold font-mono tabular-nums text-amber-400">
            {totalPoints} pts total
          </span>
        )}
      </div>

      {/* Body */}
      <div className="px-5 py-2">
        {/* Loading — skeleton rows */}
        {loading && (
          <div>
            {Array.from({ length: 5 }).map((_, i) => (
              <ActivityRowSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="my-3 flex items-start gap-3 rounded-xl border border-error/30 bg-error-container/20 p-4 text-sm text-error">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="flex-1 space-y-2">
              <p>{error}</p>
              <button
                type="button"
                onClick={fetchActivity}
                className="rounded-lg border border-error/40 bg-error-container px-3 py-1.5 text-xs font-semibold text-error transition hover:bg-error/20 cursor-pointer"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && activities.length === 0 && (
          <div className="py-10 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-container-high/80 ring-1 ring-white/5">
              <Activity className="h-6 w-6 stroke-[1.5] text-on-surface-variant" />
            </div>
            <p className="text-sm font-semibold text-on-surface">No activity yet</p>
            <p className="mt-1 text-xs text-on-surface-variant">
              Create posts and engage with the community to earn points.
            </p>
          </div>
        )}

        {/* Activity rows */}
        {!loading && !error && visibleActivities.length > 0 && (
          <div>
            {visibleActivities.map((activity) => (
              <ActivityRow key={activity._id} activity={activity} />
            ))}
          </div>
        )}
      </div>

      {/* Load More */}
      {!loading && !error && hasMore && (
        <div className="border-t border-outline-variant/20 px-5 py-3">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-on-surface-variant transition hover:bg-surface-container-high/60 hover:text-on-surface cursor-pointer"
          >
            <ChevronDown className="h-4 w-4" />
            Show more ({remaining} remaining)
          </button>
        </div>
      )}
    </section>
  );
};

export default ActivityFeed;
