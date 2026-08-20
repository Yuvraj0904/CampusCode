import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Heart,
  MessageCircle,
  Bookmark,
  ExternalLink,
  Github,
  Youtube,
  CheckCircle2,
  Eye,
} from "lucide-react";

import Avatar from "../common/Avatar";
import Badge from "../common/Badge";
import PostMenu from "./PostMenu";
import { likePost, savePost } from "../../services/post.service";

const PostCard = ({ post: initialPost, onPostUpdated, onPostDeleted }) => {
  const { user } = useAuth();

  const [currentPost, setCurrentPost] = useState(initialPost);
  const [isDeleted, setIsDeleted] = useState(false);

  useEffect(() => {
    setCurrentPost(initialPost);
  }, [initialPost]);

  const [liked, setLiked] = useState(
    currentPost?.likes?.some((like) => {
      const likeId = typeof like === "object" ? like._id : like;
      return likeId?.toString() === user?._id?.toString();
    }) || false,
  );
  const [saved, setSaved] = useState(currentPost?.isSaved || false);

  const [likesCount, setLikesCount] = useState(currentPost?.likes?.length || 0);

  const [savingLike, setSavingLike] = useState(false);
  const [savingPost, setSavingPost] = useState(false);

  const author = currentPost?.author || {};

  const handleLike = async () => {
    if (savingLike || !currentPost?._id || !user) return;

    const previousLiked = liked;
    const previousLikesCount = likesCount;
    const nextLiked = !previousLiked;
    const nextLikesCount = nextLiked
      ? previousLikesCount + 1
      : Math.max(0, previousLikesCount - 1);

    // Optimistic UI update
    setLiked(nextLiked);
    setLikesCount(nextLikesCount);
    setSavingLike(true);

    try {
      const response = await likePost(currentPost._id);

      if (response.success) {
        setLikesCount(response.likes);
        if (onPostUpdated) {
          onPostUpdated(currentPost._id, {
            isLiked: nextLiked,
            likes: response.likes,
          });
        }
      } else {
        // Rollback on unexpected failure
        setLiked(previousLiked);
        setLikesCount(previousLikesCount);
      }
    } catch (error) {
      console.error("Like post error:", error);
      // Rollback on network/server error
      setLiked(previousLiked);
      setLikesCount(previousLikesCount);
    } finally {
      setSavingLike(false);
    }
  };

  const handleSave = async () => {
    if (savingPost || !currentPost?._id || !user) return;

    const previousSaved = saved;
    const nextSaved = !previousSaved;

    // Optimistic UI update
    setSaved(nextSaved);
    setSavingPost(true);

    try {
      const response = await savePost(currentPost._id);

      if (response.success) {
        if (onPostUpdated) {
          onPostUpdated(currentPost._id, { isSaved: nextSaved });
        }
      } else {
        // Rollback on failure
        setSaved(previousSaved);
      }
    } catch (error) {
      console.error("Save post error:", error);
      // Rollback on network error
      setSaved(previousSaved);
    } finally {
      setSavingPost(false);
    }
  };

  const handlePostEditSuccess = (updatedPost) => {
    setCurrentPost((prev) => ({
      ...prev,
      ...updatedPost,
    }));
    onPostUpdated?.(currentPost._id, updatedPost);
  };

  const handlePostDeleteSuccess = (deletedPostId) => {
    setIsDeleted(true);
    onPostUpdated?.(deletedPostId, { isDeleted: true });
    onPostDeleted?.(deletedPostId);
  };

  if (isDeleted || !currentPost) return null;

  const formattedDate = currentPost.createdAt
    ? new Date(currentPost.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <article className="overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container transition hover:border-outline-variant/70">
      {/* Post header */}
      <div className="flex items-center justify-between px-5 pt-5">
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

              {currentPost.isVerified && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-on-surface-variant">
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
          post={currentPost}
          onPostUpdated={handlePostEditSuccess}
          onPostDeleted={handlePostDeleteSuccess}
        />
      </div>

      {/* Post content */}
      <div className="px-5 py-4">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge variant="primary">{currentPost.postType}</Badge>

          {currentPost.isPinned && <Badge variant="tertiary">Pinned</Badge>}
        </div>

        <Link to={`/posts/${currentPost._id}`}>
          <h2 className="font-headline text-xl font-bold text-on-surface transition hover:text-primary">
            {currentPost.title}
          </h2>
        </Link>

        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-on-surface-variant">
          {currentPost.content}
        </p>

        {/* Tags */}
        {currentPost.tags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {currentPost.tags.map((tag, index) => (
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
      {currentPost.images?.length > 0 && (
        <div
          className={`grid gap-1 ${
            currentPost.images.length === 1 ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          {currentPost.images.slice(0, 5).map((image, index) => (
            <Link
              key={image.public_id || index}
              to={`/posts/${currentPost._id}`}
              className={
                currentPost.images.length === 1
                  ? "block"
                  : "aspect-video overflow-hidden"
              }
            >
              <img
                src={image.url}
                alt={`${currentPost.title} ${index + 1}`}
                className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
              />
            </Link>
          ))}
        </div>
      )}

      {/* Project links */}
      {(currentPost.githubLink || currentPost.liveDemoLink || currentPost.youtubeLink) && (
        <div className="flex flex-wrap gap-2 px-5 pt-4">
          {currentPost.githubLink && (
            <a
              href={currentPost.githubLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-outline-variant/50 px-3 py-2 text-xs font-medium text-on-surface-variant transition hover:border-primary hover:text-primary"
            >
              <Github className="h-4 w-4" />
              GitHub
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {currentPost.liveDemoLink && (
            <a
              href={currentPost.liveDemoLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-outline-variant/50 px-3 py-2 text-xs font-medium text-on-surface-variant transition hover:border-primary hover:text-primary"
            >
              <ExternalLink className="h-4 w-4" />
              Live Demo
            </a>
          )}

          {currentPost.youtubeLink && (
            <a
              href={currentPost.youtubeLink}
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
      <div className="mt-4 flex items-center gap-1 border-t border-outline-variant/30 px-4 py-2">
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

        <Link
          to={`/posts/${currentPost._id}`}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-on-surface-variant transition hover:bg-surface-container-high hover:text-primary"
        >
          <MessageCircle className="h-4 w-4" />
          {currentPost.commentsCount || 0}
        </Link>

        <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-on-surface-variant">
          <Eye className="h-4 w-4" />
          {currentPost.views || 0}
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
          <Bookmark
            className="h-4 w-4"
            fill={saved ? "currentColor" : "none"}
          />
        </button>
      </div>
    </article>
  );
};

export default PostCard;
