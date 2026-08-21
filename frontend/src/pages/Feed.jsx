import React, { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, PlusSquare, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getFeedPosts } from "../services/post.service";
import PostCard from "../components/post/PostCard";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import { CardSkeleton } from "../components/common/Loading";

// Number of posts per page — matches the backend default/cap (20).
const FEED_LIMIT = 20;

const Feed = () => {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  // true only during the very first (page-1) load; shows CardSkeleton grid
  const [initialLoading, setInitialLoading] = useState(true);
  // true while any subsequent page is being fetched; keeps existing posts visible
  const [loadingMore, setLoadingMore] = useState(false);

  const [initialError, setInitialError] = useState("");
  const [loadMoreError, setLoadMoreError] = useState("");

  // The next page we will request when the user clicks "Load More"
  const [nextPage, setNextPage] = useState(2);
  const [hasNextPage, setHasNextPage] = useState(false);

  // Monotonic request counter — discards stale responses (same pattern as
  // Explore.jsx / Profile.jsx already in the project)
  const requestIdRef = useRef(0);
  // Unmount guard so we never call setState on an unmounted component
  const mountedRef = useRef(true);

  // ── fetchPage ────────────────────────────────────────────────────────────
  // isInitial=true  → page 1, clears existing posts, shows skeleton, resets state
  // isInitial=false → nextPage, appends posts, keeps existing posts visible
  const fetchPage = useCallback(async (page, isInitial) => {
    // Block duplicate concurrent Load More requests
    if (!isInitial && loadingMore) return;

    const requestId = ++requestIdRef.current;

    if (isInitial) {
      setInitialLoading(true);
      setInitialError("");
      setLoadMoreError("");
      setPosts([]);
      setNextPage(2);
      setHasNextPage(false);
    } else {
      setLoadingMore(true);
      setLoadMoreError("");
    }

    try {
      const res = await getFeedPosts(page, FEED_LIMIT);

      // Discard if a newer request has started or the component unmounted
      if (requestId !== requestIdRef.current || !mountedRef.current) return;

      if (res.success) {
        const incoming = res.posts || [];

        if (isInitial) {
          setPosts(incoming);
        } else {
          // Append while deduplicating by _id
          setPosts((prev) => {
            const existingIds = new Set(prev.map((p) => p._id));
            const fresh = incoming.filter((p) => !existingIds.has(p._id));
            return [...prev, ...fresh];
          });
        }

        setHasNextPage(res.hasNextPage ?? false);
        // Advance only after a successful append
        if (!isInitial) setNextPage((p) => p + 1);
      } else {
        const msg = res.message || "Unable to load feed.";
        if (isInitial) setInitialError(msg);
        else setLoadMoreError(msg);
      }
    } catch (err) {
      if (requestId !== requestIdRef.current || !mountedRef.current) return;

      // Ignore intentionally cancelled/aborted requests
      if (
        err.name === "CanceledError" ||
        err.code === "ERR_CANCELED" ||
        err.name === "AbortError"
      ) {
        return;
      }

      const msg =
        err.response?.data?.message || "Unable to load feed. Please try again.";
      if (isInitial) setInitialError(msg);
      else setLoadMoreError(msg);
    } finally {
      if (requestId === requestIdRef.current && mountedRef.current) {
        if (isInitial) setInitialLoading(false);
        else setLoadingMore(false);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Mount / unmount ───────────────────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true;
    fetchPage(1, true);
    return () => {
      mountedRef.current = false;
      // Bump requestId so any in-flight response is silently discarded
      requestIdRef.current += 1;
    };
  }, [fetchPage]);

  // ── Refresh handler ───────────────────────────────────────────────────────
  const handleRefresh = () => {
    fetchPage(1, true);
  };

  // ── Load More handler ─────────────────────────────────────────────────────
  const handleLoadMore = () => {
    if (!loadingMore && hasNextPage) {
      fetchPage(nextPage, false);
    }
  };

  // ────────────────────────────────────────────────────────────────────────
  // Render
  // ────────────────────────────────────────────────────────────────────────
  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Feed heading */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
            CampusCode
          </p>

          <h1 className="font-headline text-3xl font-bold text-on-surface">
            Home Feed
          </h1>

          <p className="mt-1 text-sm text-on-surface-variant">
            Discover what student developers are building.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={initialLoading}
            className="rounded-lg border border-outline-variant/50 p-2.5 text-on-surface-variant transition hover:border-primary hover:text-primary disabled:opacity-50"
            title="Refresh feed"
          >
            <RefreshCw className={`h-4 w-4 ${initialLoading ? "animate-spin" : ""}`} />
          </button>

          <Button icon={PlusSquare} onClick={() => navigate("/create-post")}>
            Create Post
          </Button>
        </div>
      </div>

      {/* ── Initial loading — CardSkeleton grid ─────────────────────────── */}
      {initialLoading && (
        <div className="space-y-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      )}

      {/* ── Initial error ────────────────────────────────────────────────── */}
      {!initialLoading && initialError && (
        <div className="flex items-start gap-3 rounded-2xl border border-error/30 bg-error-container/20 p-5 text-sm text-error">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex-1 space-y-2">
            <p className="font-semibold">{initialError}</p>
            <button
              type="button"
              onClick={handleRefresh}
              className="rounded-lg border border-error/40 bg-error-container px-3.5 py-1.5 text-xs font-semibold text-error transition hover:bg-error/20 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* ── Empty state ──────────────────────────────────────────────────── */}
      {!initialLoading && !initialError && posts.length === 0 && (
        <EmptyState
          title="No posts yet"
          description="Be the first student developer to share something with the CampusCode community."
        />
      )}

      {/* ── Posts list ───────────────────────────────────────────────────── */}
      {!initialLoading && posts.length > 0 && (
        <div className="space-y-5">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}

          {/* ── Load More loading skeleton ──────────────────────────────── */}
          {loadingMore && (
            <div className="space-y-5">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          )}

          {/* ── Load More error ─────────────────────────────────────────── */}
          {!loadingMore && loadMoreError && (
            <div className="flex items-center justify-between rounded-xl border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>Failed to load more posts.</span>
              </div>
              <button
                type="button"
                onClick={handleLoadMore}
                className="font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* ── Load More button ────────────────────────────────────────── */}
          {!loadingMore && !loadMoreError && hasNextPage && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="flex items-center gap-2 rounded-xl border border-outline-variant/40 bg-surface-container px-5 py-2.5 text-sm font-semibold text-on-surface-variant transition hover:border-primary/50 hover:text-on-surface disabled:opacity-50 cursor-pointer"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading…
                  </>
                ) : (
                  "Load More"
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Feed;
