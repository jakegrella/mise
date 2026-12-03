import createIsAdmin from '@/access/collection/isAdmin'
import isAdminOrSelf from '@/access/collection/isAdminOrSelf'
import type { CollectionConfig } from 'payload'

const isAdminAssignments = createIsAdmin({
  groups: { fieldPath: 'group' },
  concepts: { fieldPath: 'scope' },
  locations: { fieldPath: 'scope' },
})

export const Assignments: CollectionConfig = {
  slug: 'assignments',
  access: {
    read: isAdminOrSelf,
    create: isAdminAssignments,
    update: isAdminAssignments,
    delete: () => false, // TODO
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      hasMany: false,
      required: false, // an assignment can be created without a user
    },
    {
      name: 'position',
      type: 'relationship',
      relationTo: 'positions',
      hasMany: false,
      required: true, // an assignment must have a position
    },
    {
      name: 'scope',
      type: 'relationship',
      relationTo: ['groups', 'concepts', 'locations'],
      required: true,
    },
    {
      name: 'group', // every assignment belongs to a group
      type: 'relationship',
      relationTo: 'groups',
      required: true,
    },
  ],
}
