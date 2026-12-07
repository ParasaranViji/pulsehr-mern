import { EventEmitter } from "node:events";

export const AUDIT_EVENTS = {
  USER_CREATED: "user:created",
  USER_UPDATED: "user:updated",
  USER_STATUS_TOGGLED: "user:status_toggled",
  USER_DELETED: "user:deleted",
  ADMIN_ACCESS_DENIED: "rbac:access_denied",
};

const auditEmitter = new EventEmitter();

export default auditEmitter;
