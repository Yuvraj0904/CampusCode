import React from "react";
import { useNavigate } from "react-router-dom";
import { Heart, MessageCircle, UserPlus, Award, Trash2 } from "lucide-react";
import Avatar from "../common/Avatar";
import { useNotifications } from "../../context/NotificationContext";

const TYPE_META = {
  like: {
    Icon: Heart,
    color: "text-rose-400",
    bg: "bg-rose-400/10",
    getMessage: (name) => `${name} liked your post`,
  },
  comment: {
    Icon: MessageCircle,
    color: "text-sky-400",
    bg: "bg-sky-400/10",
    getMessage: (name) => `${name} commented on your post`,
  },
  follow: {
    Icon: UserPlus,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    getMessage: (name) => `${name} started following you`,
  },
  badge: {
    Icon: Award,
    color: "text-amber-400",
    bg: "bg-amber-400/10",
    getMessage: () => "You earned a new badge",
  },
};

const getRelativeTime = (dateStr) => {
  const now = Date.now();
  const diff = now - new Date(dateStr).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
};

const getNavigationPath = (notification) => {
  const { type, post, sender } = notification;
  if ((type === "like" || type === "comment") && post) {
    const postId = typeof post === "object" ? post._id : post;
    if (postId) return `/posts/${postId}`;
  }
  if (type === "follow" && sender) {
    const username = typeof sender === "object" ? sender.username : null;
    if (username) return `/profile/${username}`;
  }
  return "/notifications";
};

const NotificationItem = ({ notification }) => {
  const navigate = useNavigate();
  const { markAsRead, deleteNotification } = useNotifications();

  const { type, sender, isRead, createdAt } = notification;
  const meta = TYPE_META[type] || TYPE_META.badge;
  const { Icon, color, bg } = meta;

  // sender can be null (e.g. badge notifications). typeof null === "object" in JS,
  // so we must guard with an explicit null check before accessing any property.
  const isSenderObject = sender !== null && typeof sender === "object";
  const senderName = isSenderObject
    ? sender.name || sender.username || "CampusCode"
    : "CampusCode";
  const senderUsername = isSenderObject ? sender.username || null : null;
  const senderAvatar = isSenderObject ? sender.avatar || null : null;

  const message = type === "badge" ? meta.getMessage() : meta.getMessage(senderName);

  const handleClick = async () => {
    if (!isRead) {
      await markAsRead(notification._id);
    }
    const path = getNavigationPath(notification);
    navigate(path);
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    await deleteNotification(notification._id);
  };

  return (
    <div
      onClick={handleClick}
      className={`group relative flex items-start gap-3 rounded-xl px-4 py-3.5 transition-all duration-200 cursor-pointer
        ${isRead
          ? "bg-surface-container hover:bg-surface-container-high/70"
          : "bg-primary/5 hover:bg-primary/10 border-l-2 border-primary"
        }
      `}
    >
      {/* Avatar / Icon area */}
      <div className="relative shrink-0">
        {type !== "badge" && senderAvatar !== null ? (
          <Avatar src={senderAvatar} alt={senderName} size="md" />
        ) : (
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${bg}`}>
            <Icon className={`w-5 h-5 ${color}`} />
          </div>
        )}
        {type !== "badge" && (
          <div
            className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-background ${bg}`}
          >
            <Icon className={`w-3 h-3 ${color}`} />
          </div>
        )}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm leading-snug ${isRead ? "text-on-surface-variant" : "text-on-surface font-medium"}`}>
          {message}
        </p>
        {senderUsername && (
          <p className="text-xs text-primary/80 font-mono mt-0.5">@{senderUsername}</p>
        )}
        <p className="text-[11px] text-on-surface-variant/60 mt-1">
          {getRelativeTime(createdAt)}
        </p>
      </div>

      {/* Unread dot */}
      {!isRead && (
        <div className="shrink-0 mt-1 w-2 h-2 rounded-full bg-primary" />
      )}

      {/* Delete button */}
      <button
        type="button"
        onClick={handleDelete}
        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error/10 transition-all duration-150"
        title="Delete notification"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default NotificationItem;
