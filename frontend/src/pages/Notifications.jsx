import React from "react";
import { Bell, RefreshCw, AlertCircle } from "lucide-react";
import { useNotifications } from "../context/NotificationContext";
import NotificationList from "../components/notification/NotificationList";
import { LoadingPage } from "../components/common/Loading";
import EmptyState from "../components/common/EmptyState";

const Notifications = () => {
  const { notifications, unreadCount, loading, error, fetchNotifications } =
    useNotifications();

  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* Page Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
            CampusCode
          </p>
          <h1 className="font-headline text-3xl font-bold text-on-surface">
            Notifications
          </h1>
          {unreadCount > 0 && (
            <p className="mt-1 text-sm text-on-surface-variant">
              You have{" "}
              <span className="font-semibold text-primary">{unreadCount}</span>{" "}
              unread notification{unreadCount !== 1 ? "s" : ""}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={fetchNotifications}
          className="rounded-lg border border-outline-variant/50 p-2.5 text-on-surface-variant transition hover:border-primary hover:text-primary"
          title="Refresh notifications"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Loading */}
      {loading && <LoadingPage label="Loading notifications..." />}

      {/* Error */}
      {!loading && error && (
        <div className="flex items-start gap-3 rounded-xl border border-error/30 bg-error-container/20 px-4 py-3.5 text-sm text-error">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="flex-1">
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchNotifications}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && notifications.length === 0 && (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="When someone likes your post, comments, or follows you, you'll see it here."
        />
      )}

      {/* Notification list */}
      {!loading && !error && notifications.length > 0 && (
        <div className="rounded-xl border border-white/5 bg-surface-container overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant/70">
              All Notifications
            </span>
            {unreadCount > 0 && (
              <span className="text-xs font-mono text-primary">
                {unreadCount} unread
              </span>
            )}
          </div>
          <div className="p-2">
            <NotificationList notifications={notifications} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
