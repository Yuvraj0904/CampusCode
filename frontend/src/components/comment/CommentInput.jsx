import React, { useState } from "react";
import { Send } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Avatar from "../common/Avatar";
import Button from "../common/Button";
import { createComment } from "../../services/comment.service";

const CommentInput = ({ postId, onCommentCreated }) => {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmed = content.trim();
    if (!trimmed) {
      setError("Comment cannot be empty.");
      return;
    }

    if (!user) {
      setError("You must be logged in to post a comment.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await createComment(postId, trimmed);

      if (response.success) {
        setContent("");
        onCommentCreated?.(response.comment);
      } else {
        setError(response.message || "Unable to post your comment.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to post your comment. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex gap-3">
        {user && (
          <div className="shrink-0 hidden sm:block">
            <Avatar src={user.avatar} alt={user.name || user.username} size="sm" />
          </div>
        )}
        <div className="flex-1 space-y-2">
          <textarea
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
              if (error) setError("");
            }}
            placeholder="Write a comment or share feedback..."
            rows={3}
            disabled={loading}
            maxLength={500}
            className="w-full resize-none rounded-xl border border-outline-variant/60 bg-surface-container-high px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 transition focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60"
          />

          <div className="flex items-center justify-between">
            <div>
              {error ? (
                <p className="text-xs text-error">{error}</p>
              ) : (
                <span className="text-[11px] text-on-surface-variant/70">
                  {content.length}/500
                </span>
              )}
            </div>

            <Button
              type="submit"
              size="sm"
              icon={Send}
              iconPosition="right"
              loading={loading}
              disabled={!content.trim() || loading}
            >
              Post Comment
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default CommentInput;
