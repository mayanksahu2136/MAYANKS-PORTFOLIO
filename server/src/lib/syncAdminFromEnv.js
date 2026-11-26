const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const prisma = require('./prisma');

const ENV_FILE_PATH = path.join(__dirname, '..', '..', '.env');

function readEnvAdminConfig({ reloadFromEnvFile = false } = {}) {
  let email = process.env.ADMIN_EMAIL;
  let password = process.env.ADMIN_PASSWORD;

  if (reloadFromEnvFile && process.env.NODE_ENV !== 'production' && fs.existsSync(ENV_FILE_PATH)) {
    try {
      const parsed = dotenv.parse(fs.readFileSync(ENV_FILE_PATH, 'utf8'));
      if (parsed.ADMIN_EMAIL !== undefined) email = parsed.ADMIN_EMAIL;
      if (parsed.ADMIN_PASSWORD !== undefined) password = parsed.ADMIN_PASSWORD;
    } catch {
      // Fall back to existing process.env values if .env cannot be read
    }
  }

  return {
    email: typeof email === 'string' ? email.trim().toLowerCase() : '',
    password: typeof password === 'string' ? password : '',
  };
}

/**
 * Keeps the PostgreSQL AdminUser record aligned with ADMIN_EMAIL / ADMIN_PASSWORD
 * when configured in the environment or local .env file.
 */
async function syncAdminFromEnv({ reloadFromEnvFile = false } = {}) {
  const { email, password } = readEnvAdminConfig({ reloadFromEnvFile });
  if (!email || !password) {
    return { synced: false, reason: 'missing_env_credentials' };
  }
  if (password.length < 6) {
    return { synced: false, reason: 'password_too_short' };
  }

  const existingByEmail = await prisma.adminUser.findUnique({ where: { email } });
  if (existingByEmail) {
    const matches = await bcrypt.compare(password, existingByEmail.passwordHash);
    if (matches) {
      return { synced: false, reason: 'already_up_to_date' };
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.adminUser.update({
      where: { id: existingByEmail.id },
      data: { passwordHash },
    });
    return { synced: true, action: 'password_updated' };
  }

  const allAdmins = await prisma.adminUser.findMany();
  const passwordHash = await bcrypt.hash(password, 12);

  if (allAdmins.length === 1) {
    await prisma.adminUser.update({
      where: { id: allAdmins[0].id },
      data: { email, passwordHash },
    });
    return { synced: true, action: 'email_and_password_updated' };
  }

  await prisma.adminUser.create({
    data: { email, passwordHash, name: 'Mayank Sahu' },
  });
  return { synced: true, action: 'created' };
}

module.exports = { syncAdminFromEnv };
