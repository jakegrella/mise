import type { Access, AccessArgs, BasePayload, TypedUser, Where } from 'payload'
import getUserAdminGrants from '../utils/getUserAdminGrants'

// const isGroupAdmin = async (
//   user: TypedUser,
//   payload: BasePayload,
//   context: string,
// ): Promise<boolean | Where> => {
const isGroupAdmin = async (
  { req: { user, payload } }: AccessArgs,
  context: string,
): Promise<boolean | Where> => {
  // 🟡 deny access if no user present or user has no admin grants
  if (!user || !user.adminGrants || !user.adminGrants.docs || user.adminGrants.docs.length === 0)
    return false

  const grants = await getUserAdminGrants(user.adminGrants.docs, payload)

  if (grants.some((grant) => grant.scope.relationTo === 'groups')) {
    return {
      [context]: {
        in: grants
          .filter((grant) => grant.scope.relationTo === 'groups')
          .map((grant) => grant.scope.value),
      },
    }
  }

  return false
}

export default isGroupAdmin
