// Info: live stats of the bot, from the API.
import React, { useContext, useEffect, useState } from 'react';

import { LayoutContext } from '../../context/LayoutContext';
import api from '../../services/api';

import './Info.css';

export default function Info() {
  const { showRobsonStats } = useContext(LayoutContext);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!showRobsonStats) return;
    api
      .get('/stats')
      .then(({ data }) => setStats(data))
      .catch(() => setStats(null));
  }, [showRobsonStats]);

  if (!showRobsonStats) {
    return null;
  }
  return (
    <div className="info">
      <h1 className="heading">RobsonBot Stats</h1>
      <div className="content">
        {stats ? (
          <>
            <p>{stats.online ? '🟢 online' : '🔴 offline'}</p>
            <p>{`${stats.servers} servers`}</p>
            <p>{`${stats.commands} commands`}</p>
            <p>{`${stats.uptimeHours} hours up`}</p>
          </>
        ) : (
          <p>stats unavailable</p>
        )}
      </div>
    </div>
  );
}
