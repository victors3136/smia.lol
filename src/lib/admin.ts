import "server-only";

function configuredAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function hasConfiguredAdmins() {
  return configuredAdminEmails().length > 0;
}

export function isAdminEmail(email: string | null | undefined) {
  if (!email) {
    return false;
  }

  return configuredAdminEmails().includes(email.trim().toLowerCase());
}