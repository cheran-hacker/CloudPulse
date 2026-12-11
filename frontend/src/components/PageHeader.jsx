import { ChevronRight } from "lucide-react";

export default function PageHeader({ title, description, action, breadcrumbs = [] }) {
  return (
    <header className="cp-page-header">
      {breadcrumbs.length > 0 && (
        <nav className="cp-breadcrumb" aria-label="Breadcrumb">
          {breadcrumbs.map((item, index) => (
            <span className="cp-breadcrumb-item" key={`${item}-${index}`}>
              {item}
              {index < breadcrumbs.length - 1 && <ChevronRight size={13} />}
            </span>
          ))}
        </nav>
      )}
      <div className="cp-page-header-row">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}
