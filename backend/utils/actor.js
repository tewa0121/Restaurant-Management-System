// backend/utils/actor.js
// Returns who is performing the action. Accepts either `req` or a user object.
function actor(input) {
  const req = input && input.headers ? input : null;
  const user = req ? req.user : input || {};

  return {
    id: user?.id ?? user?.userId ?? user?._id ?? null,
    role: user?.role ?? null,
    name: user?.name ?? user?.fullName ?? user?.email ?? null,
    ip: req ? req.ip : null,
  };
}

// Support every import style:
//   const actor = require("../utils/actor")
//   const { actor } = require("../utils/actor")
//   const { getActor } = require("../utils/actor")
module.exports = actor;
module.exports.actor = actor;
module.exports.getActor = actor;
