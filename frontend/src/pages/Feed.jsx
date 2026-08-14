import React, { useEffect, useState } from "react";
import { PlusSquare, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getFeedPosts } from "../services/post.service";
import PostCard from "../components/post/PostCard";
import Button from "../components/common/Button";
import Loading from "../components/common/Loading";
import EmptyState from "../components/common/EmptyState";

const Feed = () => {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFeed = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getFeedPosts();

      if (response.success) {
        setPosts(response.posts || []);
      } else {
        setError(response.message || "Unable to load your feed.");
      }
    } catch (error) {
      console.error("Feed error:", error);

      setError(error.response?.data?.message || "Unable to load your feed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loading />
      </div>
    );
  }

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
            onClick={fetchFeed}
            className="rounded-lg border border-outline-variant/50 p-2.5 text-on-surface-variant transition hover:border-primary hover:text-primary"
            title="Refresh feed"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <Button icon={PlusSquare} onClick={() => navigate("/create-post")}>
            Create Post
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
          <span>{error}</span>

          <button
            type="button"
            onClick={fetchFeed}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty state */}
      {!error && posts.length === 0 && (
        <EmptyState
          title="No posts yet"
          description="Be the first student developer to share something with the CampusCode community."
        />
      )}

      {/* Posts */}
      {posts.length > 0 && (
        <div className="space-y-5">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Feed;
