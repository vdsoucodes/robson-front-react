// Stats: live numbers of the bot, from the API.
import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClock, faServer, faSignal, faTerminal,
} from '@fortawesome/free-solid-svg-icons';
import PropTypes from 'prop-types';
import api from '../../services/api';
import './Stats.css';

function StatCard({ icon, label, value }) {
  return (
    <div className="stat-card">
      <span className="stat-icon"><FontAwesomeIcon icon={icon} /></span>
      <div>
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  );
}

StatCard.propTypes = {
  icon: PropTypes.shape({ iconName: PropTypes.string }).isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};
StatCard.defaultProps = { value: '' };

export default function Stats() {
  const [stats, setStats] = useState(undefined); // undefined: loading, null: unavailable

  useEffect(() => {
    let active = true;
    api
      .get('/stats')
      .then(({ data }) => active && setStats(data))
      .catch(() => active && setStats(null));
    return () => { active = false; };
  }, []);

  if (stats === null) {
    return <p className="muted small">Bot stats are unavailable right now.</p>;
  }
  const show = (value) => (stats === undefined ? '…' : value);
  return (
    <div className="stats">
      <StatCard
        icon={faSignal}
        label="Status"
        value={show(stats && (stats.online ? 'Online' : 'Offline'))}
      />
      <StatCard icon={faServer} label="Servers" value={show(stats && stats.servers)} />
      <StatCard icon={faTerminal} label="Commands" value={show(stats && stats.commands)} />
      <StatCard icon={faClock} label="Hours up" value={show(stats && stats.uptimeHours)} />
    </div>
  );
}
