import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Github,
  GraduationCap,
  ImagePlus,
  Linkedin,
  Link as LinkIcon,
  MapPin,
  UserRound,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  getMyProfile,
  updateProfile,
  uploadAvatar,
} from "../services/user.service";
import Avatar from "../components/common/Avatar";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Loading from "../components/common/Loading";

const initialForm = {
  name: "",
  bio: "",
  college: "",
  branch: "Other",
  year: "1st",
  graduationYear: "",
  skills: "",
  github: "",
  linkedin: "",
  portfolio: "",
};

const branches = ["CSE", "IT", "ECE", "EEE", "ME", "CE", "Other"];
const years = ["1st", "2nd", "3rd", "4th", "Passout"];

const isValidUrl = (value) => {
  if (!value) return true;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const EditProfile = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user: authUser, setUser } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [avatar, setAvatar] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [pageError, setPageError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  const isOwnProfile = authUser?.username === username;

  useEffect(() => {
    if (authUser && !isOwnProfile) {
      navigate(`/profile/${username}`, { replace: true });
    }
  }, [authUser, isOwnProfile, navigate, username]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setPageError("");

        const response = await getMyProfile();

        if (response.success) {
          const user = response.user;
          setAvatar(user.avatar || "");
          setForm({
            name: user.name || "",
            bio: user.bio || "",
            college: user.college || "",
            branch: user.branch || "Other",
            year: user.year || "1st",
            graduationYear: user.graduationYear || "",
            skills: Array.isArray(user.skills) ? user.skills.join(", ") : "",
            github: user.github || "",
            linkedin: user.linkedin || "",
            portfolio: user.portfolio || "",
          });
        } else {
          setPageError(response.message || "Unable to load your profile.");
        }
      } catch (err) {
        setPageError(
          err.response?.data?.message || "Unable to load your profile. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (isOwnProfile) fetchProfile();
  }, [isOwnProfile]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
    setSaveMessage("");
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = "Name is required.";
    if (form.bio.length > 300) nextErrors.bio = "Bio must be 300 characters or fewer.";
    if (form.graduationYear && !/^\d+$/.test(form.graduationYear.toString())) {
      nextErrors.graduationYear = "Graduation year must be numeric.";
    }
    if (!isValidUrl(form.github)) nextErrors.github = "Enter a valid URL.";
    if (!isValidUrl(form.linkedin)) nextErrors.linkedin = "Enter a valid URL.";
    if (!isValidUrl(form.portfolio)) nextErrors.portfolio = "Enter a valid URL.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrors((current) => ({ ...current, avatar: "" }));

    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);

    try {
      const response = await uploadAvatar(file);

      if (response.success) {
        setAvatar(response.avatar);
        setAvatarPreview("");
        setUser?.((current) =>
          current ? { ...current, avatar: response.avatar } : current,
        );
      } else {
        setErrors((current) => ({
          ...current,
          avatar: response.message || "Unable to upload avatar.",
        }));
      }
    } catch (err) {
      setErrors((current) => ({
        ...current,
        avatar:
          err.response?.data?.message || "Unable to upload avatar. Please try again.",
      }));
    } finally {
      setUploading(false);
      URL.revokeObjectURL(previewUrl);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setPageError("");
    setSaveMessage("");

    const payload = {
      name: form.name.trim(),
      bio: form.bio.trim(),
      college: form.college.trim(),
      branch: form.branch,
      year: form.year,
      graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      github: form.github.trim(),
      linkedin: form.linkedin.trim(),
      portfolio: form.portfolio.trim(),
    };

    try {
      const response = await updateProfile(payload);

      if (response.success) {
        setUser?.((current) => (current ? { ...current, ...response.user } : response.user));
        setSaveMessage("Profile updated successfully.");
        navigate(`/profile/${response.user.username || username}`);
      } else {
        setPageError(response.message || "Unable to update profile.");
      }
    } catch (err) {
      setPageError(
        err.response?.data?.message || "Unable to update profile. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loading />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <button
        type="button"
        onClick={() => navigate(`/profile/${username}`)}
        className="mb-6 inline-flex items-center gap-2 text-sm text-on-surface-variant transition hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to profile
      </button>

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container"
      >
        <div className="border-b border-outline-variant/30 px-5 py-5 sm:px-6">
          <h1 className="font-headline text-2xl font-bold text-on-surface">
            Edit Profile
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Keep your CampusCode identity current for other student developers.
          </p>
        </div>

        <div className="space-y-6 px-5 py-6 sm:px-6">
          <div className="flex flex-col gap-4 rounded-xl border border-outline-variant/30 bg-surface-container-high/30 p-4 sm:flex-row sm:items-center">
            <Avatar
              src={avatarPreview || avatar}
              alt={form.name || authUser?.username}
              size="xl"
            />

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-on-surface">Profile photo</p>
              <p className="mt-1 text-xs text-on-surface-variant">
                Upload an image to update your avatar.
              </p>
              {errors.avatar && <p className="mt-2 text-xs text-error">{errors.avatar}</p>}
            </div>

            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-outline-variant/60 bg-surface-container-high px-4 py-2 text-sm font-medium text-on-surface transition hover:border-primary hover:text-primary">
              <ImagePlus className="h-4 w-4" />
              <span>{uploading ? "Uploading..." : "Choose Image"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                disabled={uploading}
                className="sr-only"
              />
            </label>
          </div>

          {pageError && (
            <div className="rounded-xl border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
              {pageError}
            </div>
          )}

          {saveMessage && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              {saveMessage}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Name"
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              error={errors.name}
              icon={UserRound}
              required
            />

            <Input
              label="College"
              value={form.college}
              onChange={(event) => updateField("college", event.target.value)}
              icon={MapPin}
            />

            <SelectField
              label="Branch"
              value={form.branch}
              onChange={(value) => updateField("branch", value)}
              options={branches}
              icon={BriefcaseBusiness}
            />

            <SelectField
              label="Year"
              value={form.year}
              onChange={(value) => updateField("year", value)}
              options={years}
              icon={GraduationCap}
            />

            <Input
              label="Graduation Year"
              value={form.graduationYear}
              onChange={(event) => updateField("graduationYear", event.target.value)}
              error={errors.graduationYear}
              icon={CalendarDays}
              inputMode="numeric"
            />

            <Input
              label="Skills"
              value={form.skills}
              onChange={(event) => updateField("skills", event.target.value)}
              placeholder="React, Node.js, MongoDB"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Bio
            </label>
            <textarea
              value={form.bio}
              onChange={(event) => updateField("bio", event.target.value)}
              rows={4}
              maxLength={300}
              className={`w-full resize-none rounded-lg border border-outline-variant/60 bg-surface-container-high px-3.5 py-2 text-sm text-on-surface placeholder:text-on-surface-variant/50 transition-all focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary ${
                errors.bio ? "border-error focus:border-error focus:ring-error" : ""
              }`}
            />
            <div className="flex justify-between gap-3 text-xs">
              <span className="text-error">{errors.bio}</span>
              <span className="text-on-surface-variant">{form.bio.length}/300</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="GitHub"
              value={form.github}
              onChange={(event) => updateField("github", event.target.value)}
              error={errors.github}
              icon={Github}
              placeholder="https://github.com/..."
            />
            <Input
              label="LinkedIn"
              value={form.linkedin}
              onChange={(event) => updateField("linkedin", event.target.value)}
              error={errors.linkedin}
              icon={Linkedin}
              placeholder="https://linkedin.com/in/..."
            />
            <Input
              label="Portfolio"
              value={form.portfolio}
              onChange={(event) => updateField("portfolio", event.target.value)}
              error={errors.portfolio}
              icon={LinkIcon}
              placeholder="https://..."
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-outline-variant/30 px-5 py-4 sm:px-6">
          <Button
            type="button"
            variant="ghost"
            disabled={saving}
            onClick={() => navigate(`/profile/${username}`)}
          >
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  );
};

const SelectField = ({ label, value, onChange, options, icon: Icon }) => (
  <div className="w-full space-y-1.5">
    <label className="block font-mono text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
      {label}
    </label>
    <div className="relative rounded-lg shadow-sm">
      {Icon && (
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-on-surface-variant">
          <Icon className="h-4 w-4" />
        </div>
      )}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-outline-variant/60 bg-surface-container-high py-2 pl-9 pr-3.5 text-sm text-on-surface transition-all focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  </div>
);

export default EditProfile;
