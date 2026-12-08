import '~/arktype.config';

import { type } from 'arktype';

const banner = type('string')
  .pipe((value) => (value === '' ? value : value.trim().replace(/[\t\n\r]/g, '')))
  .to(type("string.url | ''").message('Invalid URL'));

export const postsCreateSchema = type({
  'title?': 'string',
  'description?': 'string',
  'slug?': 'string',
  'banner?': banner,
  'summary?': 'string',
  'published?': 'boolean',
  'htmlContent?': 'string',
  'textContent?': 'string',
  'jsonContent?': 'unknown.any',
  'tagIds?': 'string[]',
});

export const postsUpdateSchema = postsCreateSchema.merge({
  id: type.string.atLeastLength(1, 'ID is required'),
});

export const postsDetailSchema = type({
  id: type.string.atLeastLength(1, 'ID is required'),
});

export const jsonValue = type('string | number | boolean | null | object.json');
