import { Inbox } from "lucide-react";

export default function EmptyState({ title = "Nothing here yet", description = "There are no records to display." }) {
  return (
    <div className="cp-empty-state">
      <span className="cp-empty-icon"><Inbox size={22} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
