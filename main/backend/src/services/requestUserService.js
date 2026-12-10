export async function getRequestUser(req) {
  if (req.user?._id) {
    return req.user;
  }

  const error = new Error('Authentication token is required');
  error.statusCode = 401;
  throw error;
}
