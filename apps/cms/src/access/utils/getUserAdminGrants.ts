import isAdminGrantObject from './isAdminGrantObject'
import isAdminGrantNumber from './isAdminGrantNumber'
import type { BasePayload } from 'payload'
import type { AdminGrant } from '@/payload-types'

const getUserAdminGrants = async (grants: (number | AdminGrant)[], payload: BasePayload) => {
  const userAdminGrants = grants.filter(isAdminGrantObject)
  // if any admin grant is a number, fetch admin grant from the database
  const adminGrantsToFetch = grants.filter(isAdminGrantNumber) || []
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
  return userAdminGrants
}

export default getUserAdminGrants
