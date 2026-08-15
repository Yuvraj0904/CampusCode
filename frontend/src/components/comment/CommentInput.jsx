import React, { useState } from "react";
import { Send } from "lucide-react";

import Button from "../common/Button";
import { createComment } from "../../services/comment.service";

const CommentInput = ({ postId, onCommentCreated }) => {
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
      <textarea
        value={content}
        onChange={(event) => {
          setContent(event.target.value);
          if (error) setError("");
        }}
        placeholder="Write a comment..."
        rows={3}
        disabled={loading}
        className="w-full resize-none rounded-xl border border-outline-variant/60 bg-surface-container-high px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 transition focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60"
      />

      {error && (
        <p className="text-xs text-error">{error}</p>
      )}

      <div className="flex justify-end">
        <Button
          type="submit"
          size="sm"
          icon={Send}
          iconPosition="right"
          loading={loading}
          disabled={!content.trim()}
        >
          Post Comment
        </Button>
      </div>
    </form>
  );
};

export default CommentInput;
