import type { Access, FieldAccess, PayloadRequest } from 'payload'
import isAdminGrantNumber from '../utils/isAdminGrantNumber'
import isAdminGrantObject from '../utils/isAdminGrantObject'
import getUserAdminGrants from '../utils/getUserAdminGrants'
import isUserMiseAdmin from '../utils/isUserMiseAdmin'

const isAdminFieldLevel: FieldAccess = async ({ req: { user, payload } }): Promise<boolean> => {
  // 🟡 deny access if no user present or user has no admin grants
  if (!user || !user.adminGrants || !user.adminGrants.docs || user.adminGrants.docs.length === 0)
    return false

  const grants = user.adminGrants.docs
  const userAdminGrants = await getUserAdminGrants(grants, payload)

  // 🟡 Mise admin
  if (await isUserMiseAdmin(userAdminGrants, payload)) return true

  // TODO update all below admins to scope to correct group and scope
  // 🟡 group admin
  const userGroupAdminGrants = userAdminGrants.filter(
    (grant) => grant.scope.relationTo === 'groups',
  )
  if (userGroupAdminGrants.length > 0) return true

  // 🟡 concept admin
  // TODO

  // 🟡 location admin
  // TODO

  // determine if user is admin by looking at their admin grants
  // if they are not an admin, return false
  // if they are an admin, need to determine the scope and compare to the scope of the document

  // user.adminGrants.docs.includes
  // and document being accessed is in the group
  return false
}

export default isAdminFieldLevel
