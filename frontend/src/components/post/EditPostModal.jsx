import React, { useState, useEffect } from "react";
import {
  X,
  Github,
  ExternalLink,
  Youtube,
  Hash,
  Save,
  AlertCircle,
  ImageIcon,
} from "lucide-react";

import Modal from "../common/Modal";
import Input from "../common/Input";
import Button from "../common/Button";
import { updatePost } from "../../services/post.service";

const POST_TYPES = ["Project", "Discussion", "Question", "Achievement"];

const EditPostModal = ({ isOpen, onClose, post, onPostUpdated }) => {
  const [form, setForm] = useState({
    title: "",
    content: "",
    postType: "Project",
    tags: "",
    githubLink: "",
    liveDemoLink: "",
    youtubeLink: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  // Sync form state when post changes or modal opens
  useEffect(() => {
    if (post) {
      setForm({
        title: post.title || "",
        content: post.content || "",
        postType: post.postType || "Project",
        tags: Array.isArray(post.tags) ? post.tags.join(", ") : post.tags || "",
        githubLink: post.githubLink || "",
        liveDemoLink: post.liveDemoLink || "",
        youtubeLink: post.youtubeLink || "",
      });
      setErrors({});
      setServerError("");
    }
  }, [post, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
    setServerError("");
  };

  const validate = () => {
    const newErrors = {};

    if (!form.title.trim()) {
      newErrors.title = "Title is required.";
    } else if (form.title.trim().length > 200) {
      newErrors.title = "Title cannot exceed 200 characters.";
    }

    if (!form.content.trim()) {
      newErrors.content = "Content is required.";
    }

    if (!form.postType) {
      newErrors.postType = "Post type is required.";
    }

    if (form.githubLink.trim()) {
      try {
        new URL(form.githubLink.trim());
      } catch {
        newErrors.githubLink = "Please enter a valid URL.";
      }
    }

    if (form.liveDemoLink.trim()) {
      try {
        new URL(form.liveDemoLink.trim());
      } catch {
        newErrors.liveDemoLink = "Please enter a valid URL.";
      }
    }

    if (form.youtubeLink.trim()) {
      try {
        new URL(form.youtubeLink.trim());
      } catch {
        newErrors.youtubeLink = "Please enter a valid URL.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;
    if (saving || !post?._id) return;

    setSaving(true);
    setServerError("");

    try {
      const tagsArray = form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
        postType: form.postType,
        tags: tagsArray,
        githubLink: form.githubLink.trim(),
        liveDemoLink: form.liveDemoLink.trim(),
        youtubeLink: form.youtubeLink.trim(),
      };

      const response = await updatePost(post._id, payload);

      if (response.success) {
        onPostUpdated?.(response.post);
        onClose();
      } else {
        setServerError(response.message || "Failed to update post.");
      }
    } catch (err) {
      console.error("Update post error:", err);
      const validationErrors = err.response?.data?.errors;

      if (Array.isArray(validationErrors)) {
        setServerError(
          validationErrors
            .map((item) => item.msg)
            .filter(Boolean)
            .join(" "),
        );
      } else {
        setServerError(
          err.response?.data?.message ||
            "Unable to update post. Please try again.",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !saving && onClose()}
      title="Edit Post"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {serverError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-error/30 bg-error-container/20 px-4 py-3 text-xs text-error">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Title */}
        <Input
          label="Title"
          name="title"
          type="text"
          placeholder="Give your post a clear title..."
          value={form.title}
          onChange={handleChange}
          error={errors.title}
          required
        />

        {/* Post Type */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant font-mono">
            Post Type <span className="text-error">*</span>
          </label>
          <select
            name="postType"
            value={form.postType}
            onChange={handleChange}
            className="w-full rounded-lg border border-outline-variant/60 bg-surface-container-high px-3.5 py-2.5 text-sm text-on-surface outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
          >
            {POST_TYPES.map((type) => (
              <option key={type} value={type} className="bg-surface-container">
                {type}
              </option>
            ))}
          </select>
          {errors.postType && (
            <p className="text-xs text-error">{errors.postType}</p>
          )}
        </div>

        {/* Content */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant font-mono">
            Content <span className="text-error">*</span>
          </label>
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            placeholder="Tell the CampusCode community about your post..."
            rows={7}
            className={`w-full resize-y rounded-lg border bg-surface-container-high px-3.5 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 outline-none transition ${
              errors.content
                ? "border-error focus:border-error focus:ring-1 focus:ring-error"
                : "border-outline-variant/60 focus:border-primary focus:ring-1 focus:ring-primary"
            }`}
          />
          {errors.content && (
            <p className="text-xs text-error">{errors.content}</p>
          )}
        </div>

        {/* Tags */}
        <div className="space-y-1">
          <Input
            label="Tags"
            name="tags"
            type="text"
            placeholder="react, nodejs, mongodb, javascript"
            value={form.tags}
            onChange={handleChange}
            icon={Hash}
          />
          <p className="text-[11px] text-on-surface-variant">
            Separate multiple tags with commas.
          </p>
        </div>

        {/* Project Links Section */}
        <div className="space-y-3 pt-1">
          <div>
            <h4 className="font-headline text-sm font-semibold text-on-surface">
              Project Links (Optional)
            </h4>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="GitHub URL"
              name="githubLink"
              type="url"
              placeholder="https://github.com/..."
              value={form.githubLink}
              onChange={handleChange}
              error={errors.githubLink}
              icon={Github}
            />

            <Input
              label="Live Demo URL"
              name="liveDemoLink"
              type="url"
              placeholder="https://project.com"
              value={form.liveDemoLink}
              onChange={handleChange}
              error={errors.liveDemoLink}
              icon={ExternalLink}
            />

            <Input
              label="YouTube URL"
              name="youtubeLink"
              type="url"
              placeholder="https://youtube.com/..."
              value={form.youtubeLink}
              onChange={handleChange}
              error={errors.youtubeLink}
              icon={Youtube}
            />
          </div>
        </div>

        {/* Images Notice */}
        {post?.images && post.images.length > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-outline-variant/30 bg-surface-container-high/40 px-3.5 py-2.5 text-xs text-on-surface-variant">
            <ImageIcon className="h-4 w-4 text-primary shrink-0" />
            <span>
              This post has {post.images.length} attached image
              {post.images.length > 1 ? "s" : ""}. Existing images will remain
              attached.
            </span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-outline-variant/30 pt-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            size="sm"
            loading={saving}
            icon={Save}
            disabled={saving}
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default EditPostModal;
