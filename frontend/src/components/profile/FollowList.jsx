import React from "react";
import { Link } from "react-router-dom";
import { Users } from "lucide-react";

import Avatar from "../common/Avatar";
import EmptyState from "../common/EmptyState";
import Modal from "../common/Modal";

const FollowList = ({ isOpen, onClose, title, users = [] }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      {users.length === 0 ? (
        <EmptyState
          icon={Users}
          title={`No ${title.toLowerCase()} yet`}
          description="Connections will appear here when students start linking up."
          className="border-outline-variant/30 bg-surface-container-high/30 p-8"
        />
      ) : (
        <div className="space-y-2">
          {users.map((user) => (
            <Link
              key={user._id || user.username}
              to={`/profile/${user.username}`}
              onClick={onClose}
              className="flex items-center gap-3 rounded-xl border border-outline-variant/30 bg-surface-container/60 p-3 transition hover:border-primary/50 hover:bg-surface-container-high"
            >
              <Avatar src={user.avatar} alt={user.name || user.username} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-on-surface">
                  {user.name || user.username}
                </p>
                <p className="truncate font-mono text-xs text-on-surface-variant">
                  @{user.username}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Modal>
  );
};

export default FollowList;
