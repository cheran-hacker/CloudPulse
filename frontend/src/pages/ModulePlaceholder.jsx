import PageHeader from "../components/PageHeader.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function ModulePlaceholder({ title, description }) {
  return (
    <>
      <PageHeader title={title} description={description} breadcrumbs={["Workspace", title]} />
      <section className="cp-panel">
        <EmptyState title={`${title} workspace`} description="This module will be completed in its approved implementation phase." />
      </section>
    </>
  );
}
