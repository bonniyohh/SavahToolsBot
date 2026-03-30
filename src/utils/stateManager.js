// In-memory state store per user (stateless per session)
const userStates = new Map();

function setState(userId, state, data = {}) {
  userStates.set(userId, { state, data, updatedAt: Date.now() });
}

function getState(userId) {
  return userStates.get(userId) || { state: 'IDLE', data: {} };
}

function clearState(userId) {
  userStates.set(userId, { state: 'IDLE', data: {} });
}

function updateData(userId, newData) {
  const current = getState(userId);
  userStates.set(userId, {
    ...current,
    data: { ...current.data, ...newData },
    updatedAt: Date.now(),
  });
}

// Clean up old states every 30 minutes
setInterval(() => {
  const cutoff = Date.now() - 30 * 60 * 1000;
  for (const [userId, val] of userStates.entries()) {
    if (val.updatedAt < cutoff) userStates.delete(userId);
  }
}, 30 * 60 * 1000);

module.exports = { setState, getState, clearState, updateData };
