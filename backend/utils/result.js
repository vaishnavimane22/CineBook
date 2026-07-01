// backend-API/utils/result.js

/**
 * Send a success response
 */
function ok(res, data, status = 200) {
  return res.status(status).json({ success: true, ...data });
}

/**
 * Send an error response
 */
function fail(res, message, status = 400) {
  return res.status(status).json({ success: false, message });
}

module.exports = { ok, fail };
