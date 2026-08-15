import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Avatar from "../common/Avatar";
import Button from "../common/Button";
import Modal from "../common/Modal";
import { updateComment, deleteComment } from "../../services/comment.service";

const formatRelativeDate = (dateString) => {
  if (!dateString) return "";

  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
};

const CommentItem = ({ comment, onCommentUpdated, onCommentDeleted }) => {
  const { user } = useAuth();
  const commentUser = comment.user || {};
  const isOwner =
    user?._id?.toString() ===
    (typeof comment.user === "object"
      ? comment.user?._id?.toString()
      : comment.user?.toString());

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleSaveEdit = async () => {
    const trimmed = editContent.trim();
    if (!trimmed) {
      setEditError("Comment cannot be empty.");
      return;
    }

    setEditLoading(true);
    setEditError("");

    try {
      const response = await updateComment(comment._id, trimmed);

      if (response.success) {
        onCommentUpdated?.({
          ...response.comment,
          user: commentUser,
        });
        setIsEditing(false);
      } else {
        setEditError(response.message || "Unable to update comment.");
      }
    } catch (err) {
      setEditError(
        err.response?.data?.message || "Unable to update comment. Please try again.",
      );
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    setDeleteError("");

    try {
      const response = await deleteComment(comment._id);

      if (response.success) {
        setShowDeleteModal(false);
        onCommentDeleted?.(comment._id);
      } else {
        setDeleteError(response.message || "Unable to delete comment.");
      }
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || "Unable to delete comment. Please try again.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditContent(comment.content);
    setEditError("");
    setIsEditing(false);
  };

  return (
    <>
      <article className="flex gap-3 rounded-xl border border-outline-variant/30 bg-surface-container/60 p-4">
        <Link to={`/profile/${commentUser.username}`} className="shrink-0">
          <Avatar
            src={commentUser.avatar}
            alt={commentUser.name || commentUser.username}
            size="sm"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Link
                  to={`/profile/${commentUser.username}`}
                  className="truncate text-sm font-semibold text-on-surface hover:text-primary"
                >
                  {commentUser.name || commentUser.username}
                </Link>

                {commentUser.username && (
                  <span className="font-mono text-xs text-on-surface-variant">
                    @{commentUser.username}
                  </span>
                )}
              </div>

              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                <span>{formatRelativeDate(comment.createdAt)}</span>
                {comment.isEdited && <span>(edited)</span>}
              </div>
            </div>

            {isOwner && !isEditing && (
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="rounded-lg p-1.5 text-on-surface-variant transition hover:bg-surface-container-high hover:text-primary"
                  title="Edit comment"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDeleteError("");
                    setShowDeleteModal(true);
                  }}
                  className="rounded-lg p-1.5 text-on-surface-variant transition hover:bg-error-container/30 hover:text-error"
                  title="Delete comment"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {isEditing ? (
            <div className="mt-3 space-y-3">
              <textarea
                value={editContent}
                onChange={(event) => {
                  setEditContent(event.target.value);
                  if (editError) setEditError("");
                }}
                rows={3}
                disabled={editLoading}
                className="w-full resize-none rounded-lg border border-outline-variant/60 bg-surface-container-high px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60"
              />

              {editError && <p className="text-xs text-error">{editError}</p>}

              <div className="flex flex-wrap gap-2">
                <Button size="sm" loading={editLoading} onClick={handleSaveEdit}>
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={editLoading}
                  onClick={handleCancelEdit}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-on-surface-variant">
              {comment.content}
            </p>
          )}
        </div>
      </article>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          if (!deleteLoading) setShowDeleteModal(false);
        }}
        title="Delete comment"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-on-surface-variant">
            Are you sure you want to delete this comment? This action cannot be undone.
          </p>

          {deleteError && <p className="text-xs text-error">{deleteError}</p>}

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={deleteLoading}
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={deleteLoading}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default CommentItem;
