import React from 'react';

export function Badge({ type, children, variant = 'default', size = 'md' }) {
  let badgeClass = `badge badge-${size} `;

  if (type) {
    const t = type.toLowerCase();
    if (t === 'hackathon') badgeClass += 'badge-hackathon';
    else if (t === 'course') badgeClass += 'badge-course';
    else if (t === 'workshop') badgeClass += 'badge-workshop';
    else badgeClass += 'badge-default';
  } else if (variant === 'success') {
    badgeClass += 'badge-success';
  } else if (variant === 'danger') {
    badgeClass += 'badge-danger';
  } else if (variant === 'warning') {
    badgeClass += 'badge-warning';
  } else if (variant === 'info') {
    badgeClass += 'badge-info';
  } else if (variant === 'faculty') {
    badgeClass += 'badge-faculty';
  } else if (variant === 'student') {
    badgeClass += 'badge-student';
  } else {
    badgeClass += 'badge-default';
  }

  return <span className={badgeClass}>{children || type}</span>;
}

export default Badge;
