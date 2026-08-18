import React, { useEffect, useState } from "react";
import { Bookmark, RefreshCw, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getSavedPosts } from "../services/post.service";
import PostCard from "../components/post/PostCard";
import EmptyState from "../components/common/EmptyState";
import { CardSkeleton } from "../components/common/Loading";

const SavedPosts = () => {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchSavedPosts = async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError("");

    try {
      const response = await getSavedPosts();

      if (response && response.success) {
        // Defensive handling for null/deleted post references in array
        const validPosts = (response.posts || []).filter(
          (post) => post && typeof post === "object" && post._id
        );
        setPosts(validPosts);
      } else {
        setError(response?.message || "Unable to load your saved posts.");
      }
    } catch (err) {
      console.error("Saved posts fetch error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load your saved posts. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSavedPosts();
  }, []);

  // When a post is unsaved from within this page, remove it immediately from list
  const handlePostUpdated = (postId, updates) => {
    if (updates && updates.isSaved === false) {
      setPosts((prev) => prev.filter((post) => post && post._id !== postId));
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/5">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
              CampusCode
            </p>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20">
              <Bookmark className="w-3 h-3" /> Bookmarks
            </span>
          </div>

          <h1 className="font-headline text-3xl font-bold text-on-surface mt-1">
            Saved Posts
          </h1>

          <p className="mt-1 text-sm text-on-surface-variant">
            Technical articles, projects, and discussions you've bookmarked for quick reference.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchSavedPosts(true)}
            disabled={loading || refreshing}
            className="flex items-center gap-2 rounded-xl border border-outline-variant/40 bg-surface-container px-3.5 py-2 text-xs font-semibold text-on-surface-variant hover:border-primary/50 hover:text-on-surface transition disabled:opacity-50 cursor-pointer"
            title="Refresh saved posts"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-primary" : ""}`}
            />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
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
              onClick={() => fetchSavedPosts(false)}
              className="px-3.5 py-1.5 rounded-lg bg-error-container text-error text-xs font-semibold border border-error/40 hover:bg-error/20 transition cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && posts.length === 0 && (
        <EmptyState
          icon={Bookmark}
          title="No saved posts yet"
          description="Posts you bookmark will appear here for quick access anytime."
          actionLabel="Explore Feed"
          onAction={() => navigate("/feed")}
        />
      )}

      {/* Saved Posts List */}
      {!loading && !error && posts.length > 0 && (
        <div className="space-y-5">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={{ ...post, isSaved: true }}
              onPostUpdated={handlePostUpdated}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedPosts;
