import PropTypes from 'prop-types';

/**
 * Reusable stat card component for admin dashboard.
 * Displays a label, count value, and icon with styled background.
 * @param {Object} props
 * @param {string} props.title - The label/title for the stat.
 * @param {number|string} props.value - The count or value to display.
 * @param {string} props.icon - The emoji or icon string to render.
 * @param {string} props.color - The color theme key (e.g. 'primary', 'accent', 'success', 'warning', 'error').
 * @returns {JSX.Element}
 */

const colorMap = {
  primary: {
    bg: 'bg-primary-50',
    iconBg: 'bg-primary-200',
    text: 'text-primary-700',
  },
  accent: {
    bg: 'bg-accent-50',
    iconBg: 'bg-accent-200',
    text: 'text-accent-700',
  },
  success: {
    bg: 'bg-success-50',
    iconBg: 'bg-success-500/20',
    text: 'text-success-700',
  },
  warning: {
    bg: 'bg-warning-50',
    iconBg: 'bg-warning-500/20',
    text: 'text-warning-700',
  },
  error: {
    bg: 'bg-error-50',
    iconBg: 'bg-error-500/20',
    text: 'text-error-700',
  },
  secondary: {
    bg: 'bg-secondary-50',
    iconBg: 'bg-secondary-200',
    text: 'text-secondary-700',
  },
};

export function StatCard({ title, value, icon, color }) {
  const colors = colorMap[color] || colorMap.primary;

  return (
    <div className={`${colors.bg} rounded-lg p-6 shadow-sm transition-shadow hover:shadow-md`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-secondary-500">{title}</p>
          <p className={`mt-1 text-3xl font-bold ${colors.text}`}>{value}</p>
        </div>
        <div className={`${colors.iconBg} inline-flex items-center justify-center w-12 h-12 rounded-full text-2xl`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  icon: PropTypes.string.isRequired,
  color: PropTypes.oneOf(['primary', 'accent', 'success', 'warning', 'error', 'secondary']),
};

StatCard.defaultProps = {
  color: 'primary',
};

export default StatCard;