import React from "react";
import NotificationItem from "./NotificationItem";

class NotificationErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null; // silently skip the broken item
    return this.props.children;
  }
}

const NotificationList = ({ notifications }) => {
  return (
    <div className="space-y-1.5">
      {notifications.map((notification) => (
        <NotificationErrorBoundary key={notification._id}>
          <NotificationItem notification={notification} />
        </NotificationErrorBoundary>
      ))}
    </div>
  );
};

export default NotificationList;
