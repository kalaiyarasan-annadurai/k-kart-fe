import { useEffect, useState } from "react";
import { Badge, IconButton } from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import { Link } from "react-router-dom";
import { getMyNotifications } from "../../api/axios";

export default function NotificationsBell() {
  const [unread, setUnread] = useState(0);
  const [signedIn, setSignedIn] = useState(() => Boolean(sessionStorage.getItem("kkart-token")));

  useEffect(() => {
    let active = true;
    const refresh = () => {
      const hasToken = Boolean(sessionStorage.getItem("kkart-token"));
      setSignedIn(hasToken);
      if (!hasToken) {
        if (active) setUnread(0);
        return;
      }
      void getMyNotifications()
        .then((feed) => {
          if (active) setUnread(feed.unreadCount);
        })
        .catch(() => {
          if (active) setUnread(0);
        });
    };

    queueMicrotask(refresh);
    window.addEventListener("kkart-auth-changed", refresh);
    window.addEventListener("k-kart-notifications-updated", refresh);
    return () => {
      active = false;
      window.removeEventListener("kkart-auth-changed", refresh);
      window.removeEventListener("k-kart-notifications-updated", refresh);
    };
  }, []);

  if (!signedIn) return null;

  return (
    <IconButton
      color="inherit"
      component={Link}
      to="/account?section=notifications"
      aria-label={`Notifications, ${unread} unread`}
    >
      <Badge badgeContent={unread} color="secondary">
        <NotificationsNoneIcon />
      </Badge>
    </IconButton>
  );
}
