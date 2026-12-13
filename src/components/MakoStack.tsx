import React from 'react';
import { Bell, X } from 'lucide-react';
import { useOs } from '../OsContext';

export const MakoStack: React.FC = () => {
  const { notifications, dismissNotification, system } = useOs();

  if (system.dnd || notifications.length === 0) return null;

  return (
    <div className="mako-stack" aria-live="polite">
      {notifications.map((n) => (
        <div key={n.id} className={`mako-toast urgency-${n.urgency}`}>
          <div className="mako-head">
            <span className="mako-app">
              <Bell size={10} />
              {n.app}
            </span>
            <button
              className="mako-close"
              onClick={() => dismissNotification(n.id)}
              aria-label="Dismiss notification"
            >
              <X size={11} />
            </button>
          </div>
          <div className="mako-title">{n.title}</div>
          <div className="mako-body">{n.body}</div>
        </div>
      ))}
    </div>
  );
};
