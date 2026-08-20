import React, { useState, useRef, useEffect } from "react";
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Copy,
  Check,
  Share2,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import EditPostModal from "./EditPostModal";
import DeletePostModal from "./DeletePostModal";

const PostMenu = ({ post, onPostUpdated, onPostDeleted, className = "" }) => {
  const { user } = useAuth();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const menuRef = useRef(null);

  // Determine if authenticated user is the post author
  const authorId = post?.author?._id || post?.author;
  const isAuthor = Boolean(
    user?._id && authorId && authorId.toString() === user._id.toString(),
  );

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}/posts/${post._id}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setDropdownOpen(false);
      }, 1500);
    } catch (err) {
      console.error("Failed to copy link:", err);
      setDropdownOpen(false);
    }
  };

  const handleOpenEdit = () => {
    setDropdownOpen(false);
    setEditModalOpen(true);
  };

  const handleOpenDelete = () => {
    setDropdownOpen(false);
    setDeleteModalOpen(true);
  };

  return (
    <div className={`relative inline-block ${className}`} ref={menuRef}>
      {/* 3-dots trigger button */}
      <button
        type="button"
        onClick={() => setDropdownOpen((prev) => !prev)}
        className="rounded-lg p-2 text-on-surface-variant transition hover:bg-surface-container-high hover:text-on-surface cursor-pointer"
        aria-label="Post options"
        title="More options"
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>

      {/* Dropdown Menu */}
      {dropdownOpen && (
        <div className="absolute right-0 top-full mt-1.5 w-44 rounded-xl border border-outline-variant/60 bg-surface-container py-1 shadow-xl z-30 focus:outline-none animate-in fade-in zoom-in-95 duration-150">
          {/* Author Actions */}
          {isAuthor && (
            <>
              <button
                type="button"
                onClick={handleOpenEdit}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer text-left"
              >
                <Pencil className="h-3.5 w-3.5 text-primary" />
                <span>Edit Post</span>
              </button>

              <button
                type="button"
                onClick={handleOpenDelete}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-error hover:bg-error-container/20 transition-colors cursor-pointer text-left"
              >
                <Trash2 className="h-3.5 w-3.5 text-error" />
                <span>Delete Post</span>
              </button>

              <div className="my-1 border-t border-outline-variant/30" />
            </>
          )}

          {/* Copy Post Link */}
          <button
            type="button"
            onClick={handleCopyLink}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer text-left"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-semibold">Link Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Edit Post Modal */}
      {isAuthor && (
        <EditPostModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          post={post}
          onPostUpdated={onPostUpdated}
        />
      )}

      {/* Delete Post Confirmation Modal */}
      {isAuthor && (
        <DeletePostModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          post={post}
          onPostDeleted={onPostDeleted}
        />
      )}
    </div>
  );
};

export default PostMenu;
