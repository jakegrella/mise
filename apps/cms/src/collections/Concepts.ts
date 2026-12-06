import createIsAdmin from '@/access/collection/isAdmin'
import isAdminOrSelf from '@/access/collection/isAdminOrSelf'
import type { CollectionConfig } from 'payload'

const isAdminConcepts = createIsAdmin({
  groups: { fieldPath: 'group' },
})

export const Concepts: CollectionConfig = {
  slug: 'concepts',
  access: {
    read: isAdminOrSelf,
    create: isAdminConcepts,
    update: isAdminConcepts,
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
      unique: false, // two companies could have the same name
    },
    {
      name: 'group',
      type: 'relationship',
      relationTo: 'groups',
      hasMany: false, // a concept can only belong to one group
      required: true, // a concept must belong to a group
    },
    {
      name: 'locations',
      type: 'join',
      collection: 'locations',
      on: 'concept',
    },
  ],
}
