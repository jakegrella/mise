import createIsAdmin from '@/access/collection/isAdmin'
import isAdminOrSelf from '@/access/collection/isAdminOrSelf'
import type { CollectionConfig } from 'payload'

const isAdminKnowledgeDocuments = createIsAdmin({
  groups: { fieldPath: 'group' },
  concepts: { fieldPath: 'scope' },
  locations: { fieldPath: 'scope' },
})

export const KnowledgeDocuments: CollectionConfig = {
  slug: 'knowledge-documents',
  access: {
    read: isAdminOrSelf,
    create: isAdminKnowledgeDocuments,
    update: isAdminKnowledgeDocuments,
    delete: () => false, // TODO
  },
  fields: [
    {
      name: 'group',
      type: 'relationship',
      relationTo: 'groups',
      hasMany: false, // a knowledge document can only belong to one group
      required: true, // a knowledge document must belong to a group
    },
    {
      name: 'scope',
      type: 'relationship',
      relationTo: ['groups', 'concepts', 'locations'],
      required: true, // a knowledge document must have a scope
      defaultValue: 'groups', // default scope is 'groups'
    },
    {
      name: 'intendedAudience',
      type: 'relationship',
      relationTo: ['departments', 'positions'],
      hasMany: true, // a knowledge document can target multiple departments and/or positions
      required: false, // intended audience is optional
    },
  ],
}
