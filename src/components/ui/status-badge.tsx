import { cn } from '@/lib/utils';

type ApplicationStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';

interface StatusBadgeProps {
  status: ApplicationStatus;
  className?: string;
}

const statusConfig: Record<ApplicationStatus, { label: string; className: string }> = {
  draft: {
    label: 'Draft',
    className: 'status-draft',
  },
  submitted: {
    label: 'Submitted',
    className: 'status-submitted',
  },
  under_review: {
    label: 'Under Review',
    className: 'status-under-review',
  },
  approved: {
    label: 'Approved',
    className: 'status-approved',
  },
  rejected: {
    label: 'Rejected',
    className: 'status-rejected',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span className={cn('academic-badge', config.className, className)}>
      {config.label}
    </span>
  );
}
