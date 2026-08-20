import React, { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Loading from "../common/Loading";
import EmptyState from "../common/EmptyState";
import CommentInput from "./CommentInput";
import CommentItem from "./CommentItem";
import { getCommentsByPost } from "../../services/comment.service";

const CommentList = ({ postId, onCommentCountChange }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fetchRequestId = useRef(0);

  const fetchComments = useCallback(async () => {
    const currentId = ++fetchRequestId.current;
    try {
      setLoading(true);
      setError("");

      const response = await getCommentsByPost(postId);

      if (currentId !== fetchRequestId.current) return;

      if (response.success) {
        setComments(response.comments || []);
      } else {
        setError(response.message || "Unable to load comments.");
      }
    } catch (err) {
      if (currentId !== fetchRequestId.current) return;

      setError(
        err.response?.data?.message || "Unable to load comments. Please try again.",
      );
    } finally {
      if (currentId === fetchRequestId.current) {
        setLoading(false);
      }
    }
  }, [postId]);

  useEffect(() => {
    fetchComments();
    return () => {
      fetchRequestId.current++;
    };
  }, [fetchComments]);

  const handleCommentCreated = (comment) => {
    const enrichedComment = {
      ...comment,
      user: comment.user || user,
    };

    setComments((prev) => [enrichedComment, ...prev]);
    onCommentCountChange?.(1);
  };

  const handleCommentUpdated = (updatedComment) => {
    setComments((prev) =>
      prev.map((comment) =>
        comment._id === updatedComment._id ? updatedComment : comment,
      ),
    );
  };

  const handleCommentDeleted = (commentId) => {
    setComments((prev) => prev.filter((comment) => comment._id !== commentId));
    onCommentCountChange?.(-1);
  };

  return (
    <section className="mt-8 space-y-5">
      <div className="flex items-center gap-2">
        <MessageCircle className="h-5 w-5 text-primary" />
        <h2 className="font-headline text-xl font-bold text-on-surface">
          Comments
        </h2>
        {!loading && !error && (
          <span className="rounded-full bg-surface-container-high px-2.5 py-0.5 text-xs font-medium text-on-surface-variant">
            {comments.length}
          </span>
        )}
      </div>

      <CommentInput postId={postId} onCommentCreated={handleCommentCreated} />

      {loading && (
        <div className="flex justify-center py-8">
          <Loading />
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchComments}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && comments.length === 0 && (
        <EmptyState
          icon={MessageCircle}
          title="No comments yet"
          description="Be the first to share your thoughts on this post."
        />
      )}

      {!loading && !error && comments.length > 0 && (
        <div className="space-y-3">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              onCommentUpdated={handleCommentUpdated}
              onCommentDeleted={handleCommentDeleted}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default CommentList;
