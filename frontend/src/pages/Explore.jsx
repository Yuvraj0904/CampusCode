import React, { useEffect, useState, useRef, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Flame, Search as SearchIcon, RefreshCw, Layers } from "lucide-react";

import SearchBar from "../components/common/SearchBar";
import PostCard from "../components/post/PostCard";
import EmptyState from "../components/common/EmptyState";
import { CardSkeleton } from "../components/common/Loading";
import { getTrendingPosts, searchPosts } from "../services/post.service";

const FILTER_OPTIONS = [
  "All",
  "Project",
  "Hackathon",
  "Achievement",
  "Discussion",
  "Other",
];

const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || searchParams.get("tag") || "";

  const [query, setQuery] = useState(initialQuery);
  const [activeFilter, setActiveFilter] = useState("All");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSearching, setIsSearching] = useState(Boolean(initialQuery.trim()));

  const debounceTimeoutRef = useRef(null);
  const searchRequestRef = useRef(0);

  // Fetch trending posts
  const fetchTrending = useCallback(async () => {
    const requestId = ++searchRequestRef.current;
    try {
      setLoading(true);
      setError("");
      setIsSearching(false);

      const response = await getTrendingPosts();
      if (requestId === searchRequestRef.current) {
        if (response.success) {
          setPosts(response.posts || []);
        } else {
          setError(response.message || "Failed to fetch trending posts.");
        }
      }
    } catch (err) {
      if (requestId === searchRequestRef.current) {
        console.error("Trending posts error:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load trending posts. Please try again.",
        );
      }
    } finally {
      if (requestId === searchRequestRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Fetch search results
  const executeSearch = useCallback(async (searchQuery) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      fetchTrending();
      return;
    }

    const requestId = ++searchRequestRef.current;
    try {
      setLoading(true);
      setError("");
      setIsSearching(true);

      const response = await searchPosts(trimmed);
      if (requestId === searchRequestRef.current) {
        if (response.success) {
          setPosts(response.posts || []);
        } else {
          setError(response.message || "Search failed.");
        }
      }
    } catch (err) {
      if (requestId === searchRequestRef.current) {
        console.error("Search posts error:", err);
        setError(
          err.response?.data?.message ||
            "Unable to perform search. Please try again.",
        );
      }
    } finally {
      if (requestId === searchRequestRef.current) {
        setLoading(false);
      }
    }
  }, [fetchTrending]);

  // Sync with URL query parameter changes
  useEffect(() => {
    const urlQuery = searchParams.get("q") || searchParams.get("tag") || "";
    if (urlQuery !== query) {
      setQuery(urlQuery);
      if (urlQuery.trim()) {
        executeSearch(urlQuery);
      } else {
        fetchTrending();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Initial load
  useEffect(() => {
    if (initialQuery.trim()) {
      executeSearch(initialQuery);
    } else {
      fetchTrending();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle Search Input Change with 300ms debounce
  const handleQueryChange = (val) => {
    setQuery(val);

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    const trimmed = val.trim();

    if (!trimmed) {
      // Empty query immediately updates URL and restores trending
      setSearchParams({}, { replace: true });
      fetchTrending();
      return;
    }

    debounceTimeoutRef.current = setTimeout(() => {
      setSearchParams({ q: trimmed }, { replace: true });
      executeSearch(trimmed);
    }, 300);
  };

  // Handle direct search submission (e.g. pressing enter or clicking dropdown option)
  const handleSearchSubmit = (val) => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    const trimmed = (val !== undefined ? val : query).trim();
    if (!trimmed) {
      setSearchParams({}, { replace: true });
      fetchTrending();
    } else {
      setSearchParams({ q: trimmed }, { replace: true });
      executeSearch(trimmed);
    }
  };

  // Retry action
  const handleRetry = () => {
    if (query.trim()) {
      executeSearch(query.trim());
    } else {
      fetchTrending();
    }
  };

  // Filter posts client-side based on selected post type chip
  const filteredPosts = posts.filter((post) => {
    if (activeFilter === "All") return true;
    const postType = (post.postType || "").toLowerCase();

    if (activeFilter === "Project") return postType === "project";
    if (activeFilter === "Hackathon") return postType === "hackathon";
    if (activeFilter === "Achievement") return postType === "achievement";
    if (activeFilter === "Discussion") {
      return ["discussion", "question", "interview", "blog"].includes(
        postType,
      );
    }
    if (activeFilter === "Other") {
      return (
        ![
          "project",
          "hackathon",
          "achievement",
          "discussion",
          "question",
          "interview",
          "blog",
        ].includes(postType) || postType === "other"
      );
    }
    return true;
  });

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      {/* Page Header */}
      <div>
        <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
          Explore CampusCode
        </p>
        <h1 className="font-headline text-3xl font-bold text-on-surface">
          Explore
        </h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Discover projects, hackathons and developers.
        </p>
      </div>

      {/* Section 1: Search */}
      <div className="rounded-2xl border border-outline-variant/40 bg-surface-container/60 p-4 sm:p-5">
        <SearchBar
          value={query}
          onChange={handleQueryChange}
          onSearch={handleSearchSubmit}
          placeholder="Search posts, projects, keywords or users..."
        />
      </div>

      {/* Section 2: Post Type Filters */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
          <Layers className="h-3.5 w-3.5 text-primary" />
          <span>Filter by Type</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {FILTER_OPTIONS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-primary font-semibold text-slate-950 shadow-sm ring-1 ring-primary-bright/50"
                    : "border border-outline-variant/40 bg-surface-container-high/60 text-on-surface-variant hover:border-outline-variant hover:bg-surface-container-high hover:text-on-surface"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 3: Trending Posts / Search Results Header */}
      <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3 pt-2">
        <div className="flex items-center gap-2">
          {isSearching ? (
            <>
              <SearchIcon className="h-5 w-5 text-primary" />
              <h2 className="font-headline text-lg font-bold text-on-surface">
                Search Results {query.trim() ? `for "${query.trim()}"` : ""}
              </h2>
            </>
          ) : (
            <>
              <Flame className="h-5 w-5 text-amber-400" />
              <h2 className="font-headline text-lg font-bold text-on-surface">
                Trending Posts
              </h2>
              <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                Top 10
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleRetry}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-lg border border-outline-variant/40 px-2.5 py-1.5 text-xs font-medium text-on-surface-variant transition hover:border-primary hover:text-primary disabled:opacity-50"
          title="Refresh"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRetry}
            className="font-semibold underline transition hover:text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton state */}
      {loading && (
        <div className="space-y-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      )}

      {/* Results / Empty states */}
      {!loading && !error && (
        <>
          {filteredPosts.length > 0 ? (
            <div className="space-y-5">
              {filteredPosts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          ) : isSearching ? (
            <EmptyState
              icon={SearchIcon}
              title="No posts found"
              description={`We couldn't find any ${
                activeFilter !== "All" ? `"${activeFilter}"` : ""
              } posts matching "${query.trim()}". Try searching for different keywords or tag.`}
              actionLabel="Clear Search"
              onAction={() => handleQueryChange("")}
            />
          ) : activeFilter !== "All" ? (
            <EmptyState
              icon={Layers}
              title={`No ${activeFilter} posts trending`}
              description={`There are currently no trending posts under the "${activeFilter}" category.`}
              actionLabel="Show All Categories"
              onAction={() => setActiveFilter("All")}
            />
          ) : (
            <EmptyState
              icon={Flame}
              title="No trending posts yet"
              description="Check back soon to discover what developers and students are building!"
            />
          )}
        </>
      )}
    </div>
  );
};

export default Explore;
