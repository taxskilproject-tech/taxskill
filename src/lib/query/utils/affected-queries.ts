import type { QueryKey } from "@tanstack/react-query";
export function affectedQueries(
  operation: string,
  actor: string,
  organization: string,
) {
  const prefix = JSON.stringify([actor, organization]).slice(0, -1) + ",";
  return (key: QueryKey) => {
    const [kind, identity, resource] = key;
    if (
      kind !== "scope" ||
      typeof identity !== "string" ||
      !identity.startsWith(prefix) ||
      typeof resource !== "string"
    )
      return false;
    if (resource === "reporting:audit") return true;
    if (operation === "MarkNotificationRead")
      return ["activities:notifications", "activities:unread_count"].includes(
        resource,
      );
    if (operation === "upload")
      return /^(documents:|activities:|workers:|reporting:|operations$)/.test(
        resource,
      );
    return (
      !resource.startsWith("sunat:") ||
      [
        "AssignAccess",
        "DeleteEntity",
        "RestoreEntity",
        "SaveMembership",
        "SaveRole",
        "CreateOrUpdateCompany",
      ].includes(operation)
    );
  };
}
