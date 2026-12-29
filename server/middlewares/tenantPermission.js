const { StatusCodes } = require("http-status-codes");
const models = require("../models");

const inForce = (now) => ({
  status: "active",
  validFrom: { $lte: now },
  $or: [{ validUntil: null }, { validUntil: { $gt: now } }],
});

// The permission codes of one member: groups plus extras, minus restrictions.
// Access limited to one organization unit does not count, because finance
// records belong to the whole tenant.
const loadPermissions = async (tenantId, userId) => {
  const now = new Date();
  const membership = await models.TenantMembershipModel.findOne({
    tenantId,
    userId,
    ...inForce(now),
  });
  if (!membership) return null;
  const access = await models.StaffAccessModel.findOne({
    tenantId,
    membershipId: membership._id,
    organizationUnitId: null,
    ...inForce(now),
  });
  if (!access) return new Set();
  const groups = await models.GroupModel.find({
    _id: { $in: access.group },
    tenantId,
    status: "active",
  });
  const refused = new Set(access.restrictedPrms.map(String));
  const ids = [...groups.flatMap((group) => group.lstOfPrms), ...access.addPrms].filter(
    (id) => !refused.has(String(id)),
  );
  const permissions = await models.PermissionModel.find({ _id: { $in: ids } });
  return new Set(permissions.map((permission) => permission.code_name));
};

// Turns the signed-in user into req.context. The sign-in middleware must run
// first and set req.user = { id, tenantId } from a verified session. Without
// it every request is refused.
const tenantContext = async (req, res, next) => {
  const userId = req.user?.id || req.user?._id;
  const tenantId = req.user?.tenantId;
  if (!userId || !tenantId) {
    return res
      .status(StatusCodes.UNAUTHORIZED)
      .json({ code: "not_signed_in", message: "Sign in first." });
  }
  try {
    const permissions = await loadPermissions(tenantId, userId);
    if (!permissions) {
      return res
        .status(StatusCodes.FORBIDDEN)
        .json({ code: "forbidden", message: "You are not a member of this institution." });
    }
    req.context = { tenantId, userId, permissions };
    return next();
  } catch (error) {
    return next(error);
  }
};

const requirePermission = (code) => (req, res, next) =>
  req.context?.permissions.has(code)
    ? next()
    : res
        .status(StatusCodes.FORBIDDEN)
        .json({ code: "forbidden", message: "You may not do this." });

module.exports = { tenantContext, requirePermission };
