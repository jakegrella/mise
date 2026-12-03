import type { Access, AccessArgs, Where } from 'payload'
import createIsAdmin from './isAdmin'
import isSelf from './isSelf'

interface AdminScopeConfig {
  [scopeType: string]: {
    fieldPath: string
    relatedLocationField?: string
  }
}

/**
 * Factory function for creating admin-or-self access control
 * Allows access if user is an admin OR if they are accessing their own record (via isSelf)
 */
function createIsAdminOrSelf(scopeConfig: AdminScopeConfig): Access {
  const adminAccess = createIsAdmin(scopeConfig)

  return async (accessArgs: AccessArgs): Promise<boolean | Where> => {
    const adminResult = await adminAccess(accessArgs)
    if (adminResult === true) return true
    if (typeof adminResult === 'object') return adminResult

    const selfResult = await isSelf(accessArgs)
    return selfResult
  }
}

// Default export: isAdminOrSelf without requiring config (uses empty config, allowing only self access)
const isAdminOrSelf: Access = async (accessArgs: AccessArgs): Promise<boolean | Where> => {
  const selfResult = await isSelf(accessArgs)
  return selfResult
}

export default isAdminOrSelf
export { createIsAdminOrSelf }
