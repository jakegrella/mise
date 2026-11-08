import { isAdmin, isAdminOrSelf } from '@/access'
import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    read: isAdminOrSelf,
    create: isAdmin,
    update: isAdminOrSelf,
    delete: () => false, // users cannot be deleted, but archived and hidden
  },
  admin: {
    useAsTitle: 'name',
  },
  auth: true,
  fields: [
    // Email added by default
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: false, // two users could have the same name
    },
    {
      name: 'group',
      type: 'relationship',
      relationTo: 'groups',
      hasMany: false, // a user can only belong to one group
      required: true, // a user must belong to a group
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'user',
      options: [
        {
          label: 'Mise Admin',
          value: 'mise-admin',
        },
        {
          label: 'Group Admin',
          value: 'group-admin',
        },
        {
          label: 'Concept Admin',
          value: 'concept-admin',
        },
        {
          label: 'Location Admin',
          value: 'location-admin',
        },
        {
          label: 'User',
          value: 'user',
        },
      ],
    },
    {
      name: 'assignments',
      type: 'join',
      collection: 'assignments',
      on: 'user',
    },
    {
      name: 'adminGrants',
      type: 'join',
      collection: 'admin-grants',
      on: 'user',
    },
  ],
}
