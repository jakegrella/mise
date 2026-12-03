import createIsAdmin from '@/access/collection/isAdmin'
import isAdminOrSelf from '@/access/collection/isAdminOrSelf'
import type { CollectionConfig } from 'payload'

const isAdminLocations = createIsAdmin({
  groups: { fieldPath: 'group' },
  concepts: { fieldPath: 'scope' },
})

export const Locations: CollectionConfig = {
  slug: 'locations',
  access: {
    read: isAdminOrSelf,
    create: isAdminLocations,
    update: isAdminLocations,
    delete: () => false, // TODO
  },
  admin: {
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: false,
    },
    {
      name: 'address',
      type: 'text',
      required: false,
      unique: false,
    },
    {
      name: 'concept',
      type: 'relationship',
      relationTo: 'concepts',
      hasMany: false,
      required: true, // a location must belong to a concept
    },
  ],
}
