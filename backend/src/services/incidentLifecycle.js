const transitions = {
  Open: ["Investigating", "Identified"],
  Investigating: ["Identified", "Monitoring"],
  Identified: ["Investigating", "Monitoring"],
  Monitoring: ["Investigating", "Identified"]
};

export function canManageIncident(user, incident) {
  const assignee = incident?.assignedTo?._id ?? incident?.assignedTo;
  return user?.role === "Admin"
    || (user?.role === "Engineer" && assignee?.toString() === user?._id?.toString());
}

export function canTransitionIncident(from, to) {
  return transitions[from]?.includes(to) ?? false;
}

export function allowedIncidentTransitions(status) {
  return transitions[status] || [];
}
