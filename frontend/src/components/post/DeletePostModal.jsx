import React, { useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";

import Modal from "../common/Modal";
import Button from "../common/Button";
import { deletePost } from "../../services/post.service";

const DeletePostModal = ({ isOpen, onClose, post, onPostDeleted }) => {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    if (deleting || !post?._id) return;

    setDeleting(true);
    setError("");

    try {
      const response = await deletePost(post._id);

      if (response.success) {
        onPostDeleted?.(post._id);
        onClose();
      } else {
        setError(response.message || "Failed to delete post.");
      }
    } catch (err) {
      console.error("Delete post error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to delete this post. Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !deleting && onClose()}
      title="Delete Post"
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Warning Banner */}
        <div className="flex items-start gap-3 rounded-xl border border-error/30 bg-error-container/20 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-error" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-error">
              This action is permanent.
            </p>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Are you sure you want to delete this post? All associated comments,
              likes, and notifications will be removed permanently.
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-xl border border-error/30 bg-error-container/20 px-4 py-3 text-xs text-error">
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 border-t border-outline-variant/30 pt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={deleting}
          >
            Cancel
          </Button>

          <Button
            variant="danger"
            size="sm"
            icon={Trash2}
            loading={deleting}
            disabled={deleting}
            onClick={handleDelete}
          >
            Delete Post
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DeletePostModal;
