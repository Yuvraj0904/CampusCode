import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Github,
  Heart,
  MessageCircle,
  Youtube,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getPostById, likePost, savePost } from "../services/post.service";
import Avatar from "../components/common/Avatar";
import Badge from "../components/common/Badge";
import Loading from "../components/common/Loading";
import CommentList from "../components/comment/CommentList";
import PostMenu from "../components/post/PostMenu";

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [commentsCount, setCommentsCount] = useState(0);

  const [savingLike, setSavingLike] = useState(false);
  const [savingPost, setSavingPost] = useState(false);

  const fetchPost = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPostById(id);

      if (response.success) {
        const fetchedPost = response.post;
        setPost(fetchedPost);
        setLikesCount(fetchedPost.likes?.length || 0);
        setCommentsCount(fetchedPost.commentsCount || 0);
        setSaved(fetchedPost.isSaved || false);
        setLiked(
          fetchedPost.likes?.some((like) => {
            const likeId = typeof like === "object" ? like._id : like;
            return likeId?.toString() === user?._id?.toString();
          }) || false,
        );
      } else {
        setError(response.message || "Unable to load this post.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load this post. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPost();
  }, [id]);

  const handleLike = async () => {
    if (savingLike || !post?._id || !user) return;

    const prevLiked = liked;
    const prevLikesCount = likesCount;
    const nextLiked = !prevLiked;
    const nextLikesCount = nextLiked
      ? prevLikesCount + 1
      : Math.max(0, prevLikesCount - 1);

    // Optimistic UI update
    setLiked(nextLiked);
    setLikesCount(nextLikesCount);
    setSavingLike(true);

    try {
      const response = await likePost(post._id);

      if (response.success) {
        setLikesCount(response.likes);
      } else {
        // Rollback
        setLiked(prevLiked);
        setLikesCount(prevLikesCount);
      }
    } catch (err) {
      console.error("Like post error:", err);
      // Rollback
      setLiked(prevLiked);
      setLikesCount(prevLikesCount);
    } finally {
      setSavingLike(false);
    }
  };

  const handleSave = async () => {
    if (savingPost || !post?._id || !user) return;

    const prevSaved = saved;
    const nextSaved = !prevSaved;

    // Optimistic UI update
    setSaved(nextSaved);
    setSavingPost(true);

    try {
      const response = await savePost(post._id);

      if (!response.success) {
        setSaved(prevSaved);
      }
    } catch (err) {
      console.error("Save post error:", err);
      setSaved(prevSaved);
    } finally {
      setSavingPost(false);
    }
  };

  const handleCommentCountChange = (delta) => {
    setCommentsCount((prev) => Math.max(0, prev + delta));
  };

  const handlePostUpdated = (updatedPost) => {
    setPost((prev) => ({
      ...prev,
      ...updatedPost,
    }));
  };

  const handlePostDeleted = () => {
    navigate("/feed", { replace: true });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 text-sm text-on-surface-variant transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="rounded-xl border border-error/30 bg-error-container/20 px-4 py-6 text-center text-sm text-error">
          <p>{error || "Post not found."}</p>
          <button
            type="button"
            onClick={fetchPost}
            className="mt-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const author = post.author || {};
  const formattedDate = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <div className="mx-auto w-full max-w-3xl">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-2 text-sm text-on-surface-variant transition hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <article className="overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container">
        {/* Post header */}
        <div className="flex items-center justify-between px-4 pt-5 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <Link to={`/profile/${author.username}`}>
              <Avatar
                src={author.avatar}
                alt={author.name || author.username}
                size="md"
              />
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Link
                  to={`/profile/${author.username}`}
                  className="truncate text-sm font-bold text-on-surface hover:text-primary"
                >
                  {author.name || author.username}
                </Link>

                {post.isVerified && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                <span className="font-mono">@{author.username}</span>
                {formattedDate && (
                  <>
                    <span>·</span>
                    <span>{formattedDate}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Author / Post Options Dropdown */}
          <PostMenu
            post={post}
            onPostUpdated={handlePostUpdated}
            onPostDeleted={handlePostDeleted}
          />
        </div>

        {/* Post content */}
        <div className="px-4 py-4 sm:px-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge variant="primary">{post.postType}</Badge>
            {post.isPinned && <Badge variant="tertiary">Pinned</Badge>}
          </div>

          <h1 className="font-headline text-2xl font-bold text-on-surface sm:text-3xl">
            {post.title}
          </h1>

          <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-on-surface-variant sm:text-base">
            {post.content}
          </p>

          {post.tags?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {post.tags.map((tag, index) => (
                <Link
                  key={`${tag}-${index}`}
                  to={`/explore?tag=${encodeURIComponent(tag)}`}
                  className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition hover:bg-primary/20"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Images */}
        {post.images?.length > 0 && (
          <div
            className={`grid gap-1 ${
              post.images.length === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
            }`}
          >
            {post.images.map((image, index) => (
              <div
                key={image.public_id || index}
                className={
                  post.images.length === 1
                    ? "block"
                    : "aspect-video overflow-hidden"
                }
              >
                <img
                  src={image.url}
                  alt={`${post.title} ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        {/* Project links */}
        {(post.githubLink || post.liveDemoLink || post.youtubeLink) && (
          <div className="flex flex-wrap gap-2 px-4 pt-4 sm:px-5">
            {post.githubLink && (
              <a
                href={post.githubLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-outline-variant/50 px-3 py-2 text-xs font-medium text-on-surface-variant transition hover:border-primary hover:text-primary"
              >
                <Github className="h-4 w-4" />
                GitHub
                <ExternalLink className="h-3 w-3" />
              </a>
            )}

            {post.liveDemoLink && (
              <a
                href={post.liveDemoLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-outline-variant/50 px-3 py-2 text-xs font-medium text-on-surface-variant transition hover:border-primary hover:text-primary"
              >
                <ExternalLink className="h-4 w-4" />
                Live Demo
              </a>
            )}

            {post.youtubeLink && (
              <a
                href={post.youtubeLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-outline-variant/50 px-3 py-2 text-xs font-medium text-on-surface-variant transition hover:border-primary hover:text-primary"
              >
                <Youtube className="h-4 w-4" />
                YouTube
              </a>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 flex items-center gap-1 border-t border-outline-variant/30 px-3 py-2 sm:px-4">
          <button
            type="button"
            onClick={handleLike}
            disabled={savingLike}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
              liked
                ? "text-rose-400 hover:bg-rose-400/10"
                : "text-on-surface-variant hover:bg-surface-container-high hover:text-rose-400"
            }`}
          >
            <Heart className="h-4 w-4" fill={liked ? "currentColor" : "none"} />
            {likesCount}
          </button>

          <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-on-surface-variant">
            <MessageCircle className="h-4 w-4" />
            {commentsCount}
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={savingPost}
            className={`ml-auto rounded-lg p-2 transition ${
              saved
                ? "text-primary hover:bg-primary/10"
                : "text-on-surface-variant hover:bg-surface-container-high hover:text-primary"
            }`}
          >
            <Bookmark className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
          </button>
        </div>

        {/* Comments */}
        <div className="border-t border-outline-variant/30 px-4 py-5 sm:px-5">
          <CommentList
            postId={post._id}
            onCommentCountChange={handleCommentCountChange}
          />
        </div>
      </article>
    </div>
  );
};

export default PostDetail;
