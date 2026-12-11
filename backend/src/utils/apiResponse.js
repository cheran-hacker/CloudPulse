export function success(res, data = null, message = "Success", status = 200, pagination = null) {
  const response = { success: true, message, data };
  if (pagination) response.pagination = pagination;
  return res.status(status).json(response);
}
