import createIsAdmin from '@/access/collection/isAdmin'
import isAdminOrSelf from '@/access/collection/isAdminOrSelf'
import type { CollectionConfig } from 'payload'

const isAdminDepartments = createIsAdmin({
  groups: { fieldPath: 'group' },
})

export const Departments: CollectionConfig = {
  slug: 'departments',
  access: {
    read: isAdminOrSelf,
    create: isAdminDepartments,
    update: isAdminDepartments,
    delete: () => false, // TODO
  },
  admin: {
    useAsTitle: 'name',
    hidden: ({ user }) =>
      // don't show collection to users with no admin grants
      user && user.adminGrants && user.adminGrants.docs && user.adminGrants.docs.length === 0,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'positions',
      type: 'join',
      collection: 'positions',
      on: 'departments',
    },
  ],
}
