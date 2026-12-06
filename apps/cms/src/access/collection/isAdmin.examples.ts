/**
 * Example usage of createIsAdmin factory function for different collections
 * 
 * The factory function takes a scopeConfig object that defines which admin scopes
 * to support and which fields they map to in each collection.
 */

import createIsAdmin from './isAdmin'

// Example 1: Simple collection with only group admin support
// For collections where you only need group-level admin access
export const groupAdminOnly = createIsAdmin({
  groups: {
    fieldPath: 'group',
  },
})

// Example 2: Collection with group and concept admin support
// Use when a collection has both direct group reference and concept assignments
export const groupAndConceptAdmin = createIsAdmin({
  groups: {
    fieldPath: 'group',
  },
  concepts: {
    fieldPath: 'assignments.scope.value',
    relatedLocationField: 'locations.concept', // Optional: for concept admins to also access related locations
  },
})

// Example 3: Collection with all admin types (group, concept, location)
// Use for complex collections like Users or Assignments
export const allAdminTypes = createIsAdmin({
  groups: {
    fieldPath: 'group',
  },
  concepts: {
    fieldPath: 'assignments.scope.value',
    relatedLocationField: 'locations.concept',
  },
  locations: {
    fieldPath: 'assignments.scope.value',
  },
})

// Example 4: Collection with location-only admin
// For location-specific resources
export const locationAdminOnly = createIsAdmin({
  locations: {
    fieldPath: 'location',
  },
})

// Example 5: Nested path admin (e.g., organization.department)
// When the field you want to filter on is nested deeper in the document
export const nestedFieldAdmin = createIsAdmin({
  departments: {
    fieldPath: 'organization.department',
  },
})

/**
 * Usage in a Collection:
 * 
 * import type { CollectionConfig } from 'payload'
 * import { groupAndConceptAdmin } from '@/access/collection/isAdmin.examples'
 * 
 * export const Users: CollectionConfig = {
 *   slug: 'users',
 *   access: {
 *     create: groupAndConceptAdmin,
 *     update: groupAndConceptAdmin,
 *     read: groupAndConceptAdmin,
 *   },
 *   fields: [
 *     // ... your fields
 *   ],
 * }
 */
