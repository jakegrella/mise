import type { Access, Where } from 'payload'
import type { AdminGrant } from '@/payload-types'

// determine if admin grant is a number or object
// if admin grant is a number, it's the id, need to fetch the admin grant from the database
const isAdminGrantNumber = (grant: number | AdminGrant) => typeof grant === 'number'
const isAdminGrantObject = (grant: number | AdminGrant) =>
  typeof grant === 'object' && !!grant && 'scope' in grant

export const isAdminOrSelf: Access = async (accessArgs): Promise<boolean | Where> => {
  const adminResult = await isAdmin(accessArgs)
  if (adminResult) return adminResult

  const selfResult = await isSelf(accessArgs)
  if (selfResult) return selfResult

  return false
}

export const isAdmin: Access = async ({ req: { user, payload } }): Promise<boolean | Where> => {
  // 🟡 deny access if no user present or user has no admin grants
  if (!user || !user.adminGrants || !user.adminGrants.docs || user.adminGrants?.docs?.length === 0)
    return false

  const userAdminGrants = user.adminGrants.docs.filter(isAdminGrantObject)
  // if any admin grant is a number, fetch admin grant from the database
  const adminGrantsToFetch = user.adminGrants.docs.filter(isAdminGrantNumber)
  if (adminGrantsToFetch.length > 0) {
    const fetchedAdminGrants = await payload.find({
      collection: 'admin-grants',
      where: { id: { in: adminGrantsToFetch } },
      depth: 0,
    })
    // add fetched admin grants to userAdminGrants
    userAdminGrants.push(...fetchedAdminGrants.docs)
  }

  if (adminGrantsToFetch.length > 0) {
    const fetchedAdminGrants = await payload.find({
      collection: 'admin-grants',
      where: { id: { in: adminGrantsToFetch } },
      depth: 0,
    })
    userAdminGrants.push(...fetchedAdminGrants.docs)
  }

  // get Mise group info
  const miseGroup = await payload.find({
    collection: 'groups',
    where: { handle: { equals: 'mise' } },
    depth: 0,
  })

  // 🟡 Mise admin
  // allow users with Mise-group-scoped admin grant to access everything
  if (
    userAdminGrants.some(
      (grant) => grant.scope.relationTo === 'groups' && grant.scope.value === miseGroup.docs[0]?.id,
    )
  ) {
    return true
  }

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

export const isSelf: Access = async ({ req: { user, payload } }): Promise<boolean | Where> => {
  if (!user) return false
  return { id: { equals: user.id } }
}
