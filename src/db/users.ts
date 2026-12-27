import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { activityLogs, users } from './schema.ts';

// Initial admin email configured via server env or default workspace owner
const DEFAULT_ADMIN_EMAIL = (process.env['ADMIN_EMAIL'] || 'hassainmiguel1@gmail.com').toLowerCase();

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string,
  avatarUrl?: string
) {
  try {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const initialRole = normalizedEmail === DEFAULT_ADMIN_EMAIL ? 'admin' : 'student';
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existing.length > 0) {
      const current = existing[0];
      const nextName = displayName && current.name === 'Estudante' ? displayName : current.name;
      const nextAvatar = avatarUrl && !current.avatarUrl ? avatarUrl : current.avatarUrl;
      const [updated] = await db
        .update(users)
        .set({
          email: normalizedEmail || current.email,
          name: nextName,
          avatarUrl: nextAvatar,
          updatedAt: new Date(),
        })
        .where(eq(users.id, current.id))
        .returning();
      return updated;
    }

    const [created] = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        name: displayName || normalizedEmail.split('@')[0] || 'Estudante',
        role: initialRole,
        avatarUrl: avatarUrl || '',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: normalizedEmail, updatedAt: new Date() },
      })
      .returning();

    return created;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Falha ao sincronizar conta na base de dados.', { cause: error });
  }
}

export async function logActivity(
  userId: number | null,
  action: string,
  entityType: string,
  entityId: string,
  details: string
) {
  try {
    await db.insert(activityLogs).values({
      userId,
      action,
      entityType,
      entityId,
      details,
    });
  } catch (error) {
    console.error('Activity log insert failed:', error);
  }
}
