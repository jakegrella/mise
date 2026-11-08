import type { CollectionConfig } from 'payload'

export const Positions: CollectionConfig = {
  slug: 'positions',
  admin: {
    useAsTitle: 'name',
  },
  auth: false,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'departments',
      type: 'relationship',
      relationTo: 'departments',
      hasMany: true, // a position can belong to multiple departments
      required: false, // a position does not need to belong to a department
    },
  ],
}
