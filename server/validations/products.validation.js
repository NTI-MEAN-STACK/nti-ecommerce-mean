const yup = require('yup');

const emptyStringToUndefined = (value, originalValue) =>
  originalValue === '' ? undefined : value;

const CATEGORIES = ['electronics', 'clothes', 'sports'];

const addProductSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(3, 'Product name must be at least 3 characters')
    .max(100, 'Product name must be at most 100 characters')
    .required('Product name is required'),

  description: yup
    .string()
    .trim()
    .min(10, 'Product description must be at least 10 characters')
    .max(1000, 'Product description must be at most 1000 characters')
    .required('Product description is required'),

  price: yup
    .number()
    .transform(emptyStringToUndefined)
    .typeError('Price must be a valid number')
    .positive('Product price must be positive')
    .required('Product price is required'),

  category: yup
    .string()
    .trim()
    .lowercase()
    .oneOf(CATEGORIES, `Category must be one of: ${CATEGORIES.join(', ')}`)
    .required('Product category is required'),

  stock: yup
    .number()
    .transform(emptyStringToUndefined)
    .typeError('Stock must be a valid number')
    .integer('Stock must be an integer')
    .min(0, 'Stock cannot be negative')
    .default(0),

  image: yup
    .string()
    .trim()
    .url('Image must be a valid URL')
    .optional(),
});

const editProductSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(3, 'Product name must be at least 3 characters')
    .max(100, 'Product name must be at most 100 characters'),

  description: yup
    .string()
    .trim()
    .min(10, 'Product description must be at least 10 characters')
    .max(1000, 'Product description must be at most 1000 characters'),

  price: yup
    .number()
    .transform(emptyStringToUndefined)
    .typeError('Price must be a valid number')
    .positive('Product price must be positive'),

  category: yup
    .string()
    .trim()
    .lowercase()
    .oneOf(CATEGORIES, `Category must be one of: ${CATEGORIES.join(', ')}`),

  stock: yup
    .number()
    .transform(emptyStringToUndefined)
    .typeError('Stock must be a valid number')
    .integer('Stock must be an integer')
    .min(0, 'Stock cannot be negative'),

  image: yup.string().trim().url('Image must be a valid URL'),
});

module.exports = {
  addProductSchema,
  editProductSchema,
};
