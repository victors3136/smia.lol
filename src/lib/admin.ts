import "server-only";

function parseList(value = "") {
  return value
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function configuredAdminEmails() {
  return parseList(process.env.ADMIN_EMAILS);
}

export function hasConfiguredAdmins() {
  return configuredAdminEmails().length > 0;
}

export function getAdminLoginEmail(username: string) {
  const configuredEmail = process.env.ADMIN_LOGIN_EMAIL?.trim();

  if (
    !configuredEmail ||
    !parseList(process.env.ADMIN_USERNAME).includes(username.trim().toLowerCase()) ||
    !isAdminEmail(configuredEmail)
  ) {
    return null;
  }

  return configuredEmail;
}

function isAdminEmail(email: string | null | undefined) {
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