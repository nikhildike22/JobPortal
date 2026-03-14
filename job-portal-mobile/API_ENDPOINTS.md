// ============================================================
// API ENDPOINT VERIFICATION SUMMARY
// ============================================================
//
// Backend Base URL: http://localhost:5000/api
//
// AUTH ROUTES:
// ------------
// POST   /auth/register          -> Register new user
// POST   /auth/login             -> Login user
// GET    /auth/user/:userId     -> Get user by ID (public)
// GET    /auth/profile           -> Get current user profile (protected)
// PUT    /auth/profile           -> Update user profile (protected)
// POST   /auth/upload-resume     -> Upload resume (protected)
// PUT    /auth/change-password  -> Change password (protected)
//
// JOBS ROUTES:
// -------------
// GET    /jobs                        -> Get all jobs (public)
// GET    /jobs/:id                    -> Get job by ID (public)
// GET    /jobs/company/my             -> Get employer's jobs (protected)
// POST   /jobs                        -> Create job (protected)
// PUT    /jobs/:id                    -> Update job (protected)
// DELETE /jobs/:id                    -> Delete job (protected)
//
// APPLICATIONS ROUTES:
// -------------------
// POST   /applications/:jobId/apply         -> Apply for job (protected)
// GET    /applications/user/applications   -> Get user's applications (protected)
// GET    /applications/job/:jobId/applications -> Get job applications (protected)
// PUT    /applications/:applicationId/status -> Update application status (protected)
//
// INTERVIEWERS ROUTES:
// --------------------
// POST   /interviewers/register              -> Register interviewer
// POST   /interviewers/login                -> Login interviewer
// GET    /interviewers/all                  -> Get all interviewers (public)
// GET    /interviewers/by-employer/:id      -> Get interviewers by employer
// POST   /interviewers/assign               -> Assign interviewer (protected)
// GET    /interviewers/application/:id       -> Get assigned application (protected)
// GET    /interviewers/assigned             -> Get all assigned applications (protected)
// POST   /interviewers/decision             -> Make decision on application (protected)
// DELETE /interviewers/:id                   -> Delete interviewer (protected)
//
// NOTIFICATIONS ROUTES:
// --------------------
// GET    /notifications              -> Get all notifications (protected)
// PUT    /notifications/:id/read     -> Mark notification as read (protected)
// PUT    /notifications/read-all     -> Mark all as read (protected)
// DELETE /notifications/:id           -> Delete notification (protected)
//
// ============================================================
