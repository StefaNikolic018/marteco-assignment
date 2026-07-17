import type { ReactNode } from "react";

type StatCardProps = {
  className: string;
  label: string;
  value: ReactNode;
};

export function StatCard({ className, label, value }: StatCardProps) {
  return (
    <div className={`stat ${className} page-enter`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
