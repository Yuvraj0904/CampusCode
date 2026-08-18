import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Heart,
  MessageCircle,
  Bookmark,
  MoreHorizontal,
  ExternalLink,
  Github,
  Youtube,
  CheckCircle2,
  Eye,
} from "lucide-react";

import Avatar from "../common/Avatar";
import Badge from "../common/Badge";
import { likePost, savePost } from "../../services/post.service";

const PostCard = ({ post, onPostUpdated }) => {
  const { user } = useAuth();
  const [liked, setLiked] = useState(
    post.likes?.some((like) => {
      const likeId = typeof like === "object" ? like._id : like;
      return likeId?.toString() === user?._id?.toString();
    }) || false,
  );
  const [saved, setSaved] = useState(post.isSaved || false);

  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);

  const [savingLike, setSavingLike] = useState(false);
  const [savingPost, setSavingPost] = useState(false);

  const author = post.author || {};

  const handleLike = async () => {
    if (savingLike) return;

    setSavingLike(true);

    try {
      const response = await likePost(post._id);

      if (response.success) {
        setLiked((prev) => !prev);
        setLikesCount(response.likes);
        if (onPostUpdated) {
          onPostUpdated(post._id, { isLiked: !liked, likes: response.likes });
        }
      }
    } catch (error) {
      console.error("Like post error:", error);
    } finally {
      setSavingLike(false);
    }
  };

  const handleSave = async () => {
    if (savingPost) return;

    setSavingPost(true);

    try {
      const response = await savePost(post._id);

      if (response.success) {
        const nextSaved = !saved;
        setSaved(nextSaved);
        if (onPostUpdated) {
          onPostUpdated(post._id, { isSaved: nextSaved });
        }
      }
    } catch (error) {
      console.error("Save post error:", error);
    } finally {
      setSavingPost(false);
    }
  };

  const formattedDate = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString("en-IN", {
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

              {post.isVerified && (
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

        <button
          type="button"
          className="rounded-lg p-2 text-on-surface-variant transition hover:bg-surface-container-high hover:text-on-surface"
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </div>

      {/* Post content */}
      <div className="px-5 py-4">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge variant="primary">{post.postType}</Badge>

          {post.isPinned && <Badge variant="tertiary">Pinned</Badge>}
        </div>

        <Link to={`/posts/${post._id}`}>
          <h2 className="font-headline text-xl font-bold text-on-surface transition hover:text-primary">
            {post.title}
          </h2>
        </Link>

        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-on-surface-variant">
          {post.content}
        </p>

        {/* Tags */}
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
            post.images.length === 1 ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          {post.images.slice(0, 5).map((image, index) => (
            <Link
              key={image.public_id || index}
              to={`/posts/${post._id}`}
              className={
                post.images.length === 1
                  ? "block"
                  : "aspect-video overflow-hidden"
              }
            >
              <img
                src={image.url}
                alt={`${post.title} ${index + 1}`}
                className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
              />
            </Link>
          ))}
        </div>
      )}

      {/* Project links */}
      {(post.githubLink || post.liveDemoLink || post.youtubeLink) && (
        <div className="flex flex-wrap gap-2 px-5 pt-4">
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
          to={`/posts/${post._id}`}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-on-surface-variant transition hover:bg-surface-container-high hover:text-primary"
        >
          <MessageCircle className="h-4 w-4" />
          {post.commentsCount || 0}
        </Link>

        <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-on-surface-variant">
          <Eye className="h-4 w-4" />
          {post.views || 0}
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
