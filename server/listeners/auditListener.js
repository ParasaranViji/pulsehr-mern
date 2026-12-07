import AuditLog from "../models/AuditLog.js";
import auditEmitter, { AUDIT_EVENTS } from "../utils/auditEmitter.js";

const registerAuditListeners = () => {
  const eventMap = [
    { event: AUDIT_EVENTS.USER_CREATED, action: "USER_CREATED" },
    { event: AUDIT_EVENTS.USER_UPDATED, action: "USER_UPDATED" },
    { event: AUDIT_EVENTS.USER_STATUS_TOGGLED, action: "USER_STATUS_TOGGLED" },
    { event: AUDIT_EVENTS.USER_DELETED, action: "USER_DELETED" },
    { event: AUDIT_EVENTS.ADMIN_ACCESS_DENIED, action: "RBAC_ACCESS_DENIED" },
  ];

  for (const { event, action } of eventMap) {
    auditEmitter.on(event, async (payload = {}) => {
      try {
        const actorUsername = payload.actor?.username || "system";
        const actorRole = payload.actor?.role || "System";
        const actorId = payload.actor?._id || payload.actor?.id || null;

        console.log(
          `[AUDIT:${action}] by ${actorUsername} (${actorRole}) -> ${
            payload.targetLabel || payload.targetId || "N/A"
          }: ${payload.details || ""}`,
        );

        await AuditLog.create({
          actorId,
          actorUsername,
          actorRole,
          action,
          targetType: payload.targetType || "User",
          targetId: payload.targetId ? String(payload.targetId) : "",
          targetLabel: payload.targetLabel || "",
          details: payload.details || "",
          ipAddress: payload.ipAddress || "",
        });
      } catch (err) {
        console.error(`Audit listener failed for ${action}:`, err.message);
      }
    });
  }
};

export default registerAuditListeners;
