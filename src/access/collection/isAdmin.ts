import type { Access, Where } from 'payload'
import getUserAdminGrants from '../utils/getUserAdminGrants'
import isUserMiseAdmin from '../utils/isUserMiseAdmin'

const isAdmin: Access = async ({ req }): Promise<boolean | Where> => {
  const { user, payload } = req
  // 🟡 deny access if no user present or user has no admin grants
  if (!user || !user.adminGrants || !user.adminGrants.docs || user.adminGrants.docs.length === 0)
    return false

  const grants = user.adminGrants.docs
  const userAdminGrants = await getUserAdminGrants(grants, payload)

  // 🟡 Mise admin
  // allow users with Mise-group-scoped admin grant to access everything
  if (await isUserMiseAdmin(userAdminGrants, payload)) return true

  // 🟡 group admin
  // allow users with group-scoped admin grants to access users within group
  const userGroupAdminGrants = userAdminGrants.filter(
    (grant) => grant.scope.relationTo === 'groups',
  )
  if (userGroupAdminGrants.length > 0) {
    return {
      'group.id': { in: userGroupAdminGrants.map((grant) => grant.scope.value) },
    }
  }

  // 🟡 concept admin
  // allow users with concept-scoped admin grants to access users with assignments that have the same concept scope or a location scope where the location is related to the concept
  const userConceptAdminGrants = userAdminGrants.filter(
    (grant) => grant.scope.relationTo === 'concepts',
  )
  const relatedLocationIds = await payload
    .find({
      collection: 'locations',
      where: { concept: { in: userConceptAdminGrants.map((grant) => grant.scope.value) } },
      depth: 0,
    })
    .then((res) => res.docs.map((location) => location.id))
  if (userConceptAdminGrants.length > 0) {
    return {
      or: [
        {
          and: [
            {
              'assignments.scope.relationTo': {
                equals: 'concepts',
              },
            },
            {
              'assignments.scope.value': {
                in: userConceptAdminGrants.map((grant) => grant.scope.value),
              },
            },
          ],
        },
        {
          and: [
            {
              'assignments.scope.relationTo': {
                equals: 'locations',
              },
            },
            {
              'assignments.scope.value': {
                in: relatedLocationIds,
              },
            },
          ],
        },
      ],
    }
  }

  // 🟡 location admin
  // allow users with location-scoped admin grants to access users with assignments that have the same location scope
  const userLocationAdminGrants = userAdminGrants.filter(
    (grant) => grant.scope.relationTo === 'locations',
  )
  if (userLocationAdminGrants.length > 0) {
    return {
      'assignments.scope.relationTo': {
        equals: 'locations',
      },
      'assignments.scope.value': {
        in: userLocationAdminGrants.map((grant) => grant.scope.value),
      },
    }
  }

  // 🟡 default
  // deny access if no admin grants match any of the above conditions
  return false
}

export default isAdmin
