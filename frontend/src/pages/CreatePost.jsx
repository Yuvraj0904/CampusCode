import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ImagePlus,
  X,
  Github,
  ExternalLink,
  Youtube,
  Hash,
  Send,
} from "lucide-react";

import api from "../services/api";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Card from "../components/common/Card";

const POST_TYPES = ["Project", "Discussion", "Question", "Achievement"];

const CreatePost = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: "",
    content: "",
    postType: "Project",
    tags: "",
    githubLink: "",
    liveDemoLink: "",
    youtubeLink: "",
  });

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  // ----------------------------------------
  // Handle text inputs
  // ----------------------------------------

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

  // ----------------------------------------
  // Image selection
  // ----------------------------------------

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (!selectedFiles.length) return;

    const availableSlots = 5 - images.length;

    if (availableSlots <= 0) {
      setServerError("You can upload a maximum of 5 images.");
      return;
    }

    const filesToAdd = selectedFiles.slice(0, availableSlots);

    const newPreviews = filesToAdd.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...filesToAdd]);
    setPreviews((prev) => [...prev, ...newPreviews]);

    setServerError("");

    // Allows selecting the same file again
    e.target.value = "";
  };

  // ----------------------------------------
  // Remove selected image
  // ----------------------------------------

  const removeImage = (index) => {
    const preview = previews[index];

    if (preview?.url) {
      URL.revokeObjectURL(preview.url);
    }

    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // ----------------------------------------
  // Frontend validation
  // ----------------------------------------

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

  // ----------------------------------------
  // Submit post
  // ----------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    setServerError("");

    try {
      const formData = new FormData();

      formData.append("title", form.title.trim());
      formData.append("content", form.content.trim());
      formData.append("postType", form.postType);

      if (form.githubLink.trim()) {
        formData.append("githubLink", form.githubLink.trim());
      }

      if (form.liveDemoLink.trim()) {
        formData.append("liveDemoLink", form.liveDemoLink.trim());
      }

      if (form.youtubeLink.trim()) {
        formData.append("youtubeLink", form.youtubeLink.trim());
      }

      // Send tags individually
      const tags = form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

      tags.forEach((tag) => {
        formData.append("tags", tag);
      });

      // Send images using the backend field name: images
      images.forEach((image) => {
        formData.append("images", image);
      });

     const response = await api.post("/posts/create", formData);

      if (response.data?.success) {
        navigate(`/posts/${response.data.post._id}`);
      }
    } catch (error) {
      console.error("Create post error:", error);

      const validationErrors = error.response?.data?.errors;

      if (Array.isArray(validationErrors)) {
        setServerError(
          validationErrors
            .map((item) => item.msg)
            .filter(Boolean)
            .join(" "),
        );
      } else {
        setServerError(
          error.response?.data?.message ||
            "Unable to create post. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-lg p-2 text-on-surface-variant transition hover:bg-surface-container-high hover:text-on-surface"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div>
          <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
            CampusCode
          </p>

          <h1 className="font-headline text-3xl font-bold text-on-surface">
            Create Post
          </h1>

          <p className="mt-1 text-sm text-on-surface-variant">
            Share your project, achievement, question, or idea.
          </p>
        </div>
      </div>

      {/* Error */}
      {serverError && (
        <div className="mb-5 rounded-lg border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
          {serverError}
        </div>
      )}

      <Card className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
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
                <option
                  key={type}
                  value={type}
                  className="bg-surface-container"
                >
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
              rows={10}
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
          <Input
            label="Tags"
            name="tags"
            type="text"
            placeholder="react, nodejs, mongodb, javascript"
            value={form.tags}
            onChange={handleChange}
            icon={Hash}
          />

          <p className="-mt-3 text-xs text-on-surface-variant">
            Separate multiple tags with commas.
          </p>

          {/* Images */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant font-mono">
                Images
              </label>

              <span className="text-xs text-on-surface-variant">
                {images.length}/5
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={images.length >= 5}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-outline-variant/70 bg-surface-container-high/50 px-4 py-8 text-sm text-on-surface-variant transition hover:border-primary hover:bg-primary/5 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ImagePlus className="h-5 w-5" />
              {images.length >= 5 ? "Maximum images reached" : "Add images"}
            </button>

            {previews.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {previews.map((preview, index) => (
                  <div
                    key={`${preview.file.name}-${index}`}
                    className="group relative aspect-video overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container"
                  >
                    <img
                      src={preview.url}
                      alt={`Preview ${index + 1}`}
                      className="h-full w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white opacity-0 transition group-hover:opacity-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Project Links */}
          <div className="space-y-4">
            <div>
              <h2 className="font-headline text-lg font-semibold text-on-surface">
                Project Links
              </h2>

              <p className="mt-1 text-xs text-on-surface-variant">
                Optional links related to your post.
              </p>
            </div>

            <Input
              label="GitHub URL"
              name="githubLink"
              type="url"
              placeholder="https://github.com/username/project"
              value={form.githubLink}
              onChange={handleChange}
              error={errors.githubLink}
              icon={Github}
            />

            <Input
              label="Live Demo URL"
              name="liveDemoLink"
              type="url"
              placeholder="https://your-project.com"
              value={form.liveDemoLink}
              onChange={handleChange}
              error={errors.liveDemoLink}
              icon={ExternalLink}
            />

            <Input
              label="YouTube URL"
              name="youtubeLink"
              type="url"
              placeholder="https://youtube.com/watch?v=..."
              value={form.youtubeLink}
              onChange={handleChange}
              error={errors.youtubeLink}
              icon={Youtube}
            />
          </div>

          {/* Submit */}
          <div className="flex flex-col-reverse gap-3 border-t border-outline-variant/30 pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              loading={loading}
              icon={Send}
              iconPosition="right"
            >
              Publish Post
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CreatePost;
