import type { Access, AccessArgs, Where } from 'payload'
import getUserAdminGrants from '../utils/getUserAdminGrants'
import isUserMiseAdmin from '../utils/isUserMiseAdmin'

interface AdminScopeConfig {
  [scopeType: string]: {
    fieldPath: string
    relatedLocationField?: string
  }
}

/**
 * Factory function for creating admin access control with support for all admin types
 * @param scopeConfig - Map of scope types (e.g., 'groups', 'concepts', 'locations') to their field paths
 * @example
 * // For a collection with group and concept admin scopes
 * isAdmin({ groups: { fieldPath: 'group' }, concepts: { fieldPath: 'assignments.scope.value', relatedLocationField: 'locations.concept' } })
 */
function createIsAdmin(scopeConfig: AdminScopeConfig): Access {
  return async ({ req: { user, payload } }: AccessArgs): Promise<boolean | Where> => {
    if (!user || !user.adminGrants || !user.adminGrants.docs || user.adminGrants.docs.length === 0)
      return false

    const userAdminGrants = await getUserAdminGrants(user.adminGrants.docs, payload)

    // Mise admin bypass - allow access to everything
    if (await isUserMiseAdmin(userAdminGrants, payload)) return true

    const orConditions: Where[] = []

    // Process each configured scope type
    for (const [scopeType, config] of Object.entries(scopeConfig)) {
      const grantsForScope = userAdminGrants.filter((grant) => grant.scope.relationTo === scopeType)

      if (grantsForScope.length === 0) continue

      const scopeValues = grantsForScope.map((grant) => grant.scope.value)

      // Handle scopes with related location lookups
      if (config.relatedLocationField) {
        const relatedLocationIds = await payload
          .find({
            collection: 'locations',
            where: { concept: { in: scopeValues } },
            depth: 0,
          })
          .then((res) => res.docs.map((location) => location.id))

        orConditions.push({
          or: [
            {
              [config.fieldPath]: { in: scopeValues },
            },
            {
              [config.relatedLocationField]: { in: relatedLocationIds },
            },
          ],
        })
      } else {
        // Simple scope without related lookups
        orConditions.push({
          [config.fieldPath]: { in: scopeValues },
        })
      }
    }

    // Return combined conditions or deny access
    if (orConditions.length === 0) return false

    if (orConditions.length === 1) return orConditions[0]

    return { or: orConditions }
  }
}

export default createIsAdmin
