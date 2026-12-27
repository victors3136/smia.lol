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

export function getAdminLoginEmail(username: string) {
  const configuredUsernames = (process.env.ADMIN_USERNAME ?? "")
    .split(",")
    .map((configuredUsername) => configuredUsername.trim().toLowerCase())
    .filter(Boolean);
  const configuredEmail = process.env.ADMIN_LOGIN_EMAIL?.trim();

  if (
    configuredUsernames.length === 0 ||
    !configuredEmail ||
    !configuredUsernames.includes(username.trim().toLowerCase()) ||
    !isAdminEmail(configuredEmail)
  ) {
    return null;
  }

  return configuredEmail;
}

export function isAdminEmail(email: string | null | undefined) {
  if (!email) {
    return false;
  }

  return configuredAdminEmails().includes(email.trim().toLowerCase());
}

export function isAdminUser(user: {
  email?: string | null;
  app_metadata?: Record<string, unknown> | null;
} | null | undefined) {
  return Boolean(user?.app_metadata?.is_admin === true && isAdminEmail(user.email));
}