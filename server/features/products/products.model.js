const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [3, 'Product name must be at least 3 characters'],
      maxlength: [100, 'Product name must be at most 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      minlength: [10, 'Product description must be at least 10 characters'],
      maxlength: [1000, 'Product description must be at most 1000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Product price must be positive'],
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true,
      lowercase: true,
      enum: {
        values: ['electronics', 'clothes', 'sports'],
        message: 'Category must be electronics, clothes, or sports',
      },
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    image: {
      url: {
        type: String,
        required: [true, 'Product image URL is required'],
        trim: true,
        match: [/^https?:\/\/.+/, 'Image must be a valid http/https URL'],
      },
      public_id: {
        type: String,
        default: null,
      },
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    isSeeded: {
      type: Boolean,
      default: false,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ category: 1, price: 1 });

// Automatically exclude soft-deleted products unless `isDeleted` is explicitly queried
productSchema.pre(/^find/, function () {
  const filter = this.getFilter();
  if (filter.isDeleted === undefined) {
    filter.isDeleted = false;
  }
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
