import type { Access, FieldAccess } from 'payload';
import type { User } from '@/payload.types';

type Role = NonNullable<User['roles']>[number];

const hasRole = (user: Pick<User, 'roles'> | null | undefined, ...roles: Role[]) => {
  return Boolean(user?.roles?.some((it) => roles.includes(it)));
};

const anyone: Access = () => true;

const authenticated: Access = ({ req: { user } }) => {
  return Boolean(user);
};

const admin: Access = ({ req: { user } }) => {
  return hasRole(user, 'admin');
};

const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (hasRole(user, 'admin')) return true;
  return { id: { equals: user.id } };
};

const adminFieldLevel: FieldAccess<{ id: string }, User> = ({ req: { user } }) => {
  return hasRole(user, 'admin');
};

const authenticatedOrPublished: Access = ({ req: { user } }) => {
  if (user) return true;
  return { _status: { equals: 'published' } };
};

const adminOrPublished: Access = ({ req: { user } }) => {
  if (hasRole(user, 'admin')) return true;
  return { _status: { equals: 'published' } };
};

const customerFieldLevel: FieldAccess = ({ req: { user } }) => {
  return hasRole(user, 'user');
};

const adminOrDocumentOwner: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (hasRole(user, 'admin')) return true;
  return { customer: { equals: user.id } };
};

export {
  admin,
  adminFieldLevel,
  adminOrDocumentOwner,
  adminOrPublished,
  adminOrSelf,
  anyone,
  authenticated,
  authenticatedOrPublished,
  customerFieldLevel,
  hasRole,
};
