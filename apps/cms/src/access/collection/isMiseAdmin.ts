import type { Access } from 'payload'
import isUserMiseAdmin from '../utils/isUserMiseAdmin'
import getUserAdminGrants from '../utils/getUserAdminGrants'

const isMiseAdmin: Access = async ({ req: { user, payload } }): Promise<boolean> => {
  // 🟡 deny access if no user present or user has no admin grants
  if (!user || !user.adminGrants || !user.adminGrants.docs || user.adminGrants.docs.length === 0)
    return false

  const grants = user.adminGrants.docs
  const userAdminGrants = await getUserAdminGrants(grants, payload)

  // 🟡 Mise admin
  // allow users with Mise-group-scoped admin grant to access everything
  if (await isUserMiseAdmin(userAdminGrants, payload)) return true

  return false
}

export default isMiseAdmin
