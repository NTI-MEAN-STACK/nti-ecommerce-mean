const mongoose = require('mongoose');
const Product = require('./products.model');
const AppError = require('../../utils/AppError');
const ApiFeatures = require('../../utils/ApiFeature');
const { destroyCloudinaryImage } = require('../../config/cloudinary');

class ProductService {
  // Prevent mass-assignment / injection of internal fields like isDeleted
  #allowFields(body, ...allowedFields) {
    const filtered = {};
    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        filtered[key] = body[key];
      }
    }
    return filtered;
  }

  async getAllProducts(queryStr = {}) {
    const features = new ApiFeatures(Product.find(), queryStr)
      .filter()
      .search()
      .sort()
      .fields()
      .pagination();

    const [products, total] = await Promise.all([
      features.query,
      Product.countDocuments(
        mongoose.trusted({
          ...features.queryFilter,
          ...features.querySearch,
          isDeleted: false,
        })
      ),
    ]);

    return {
      products,
      total,
      page: features.page,
      limit: features.limit,
    };
  }

  async getDeletedProducts() {
    return Product.find({ isDeleted: true });
  }

  async getProductStats() {
    return Product.aggregate([
      { $match: { isDeleted: { $ne: true } } },
      { $sort: { price: -1 } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          avgPrice: { $avg: '$price' },
          mostExpensiveProduct: { $first: '$name' },
        },
      },
      { $sort: { avgPrice: -1 } },
    ]);
  }

  async getProductById(id) {
    const product = await Product.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  async createProduct(body, file) {
    const data = this.#allowFields(
      body,
      'name',
      'description',
      'price',
      'category',
      'stock'
    );

    if (file) {
      data.image = {
        url: file.path,
        public_id: file.filename,
      };
    } else if (typeof body.image === 'string' && body.image.trim()) {
      data.image = {
        url: body.image.trim(),
        public_id: null,
      };
    } else {
      throw new AppError('Product image is required', 400);
    }

    return Product.create(data);
  }

  async updateProduct(id, body, file) {
    const existingProduct = await Product.findById(id);
    if (!existingProduct) {
      throw new AppError('Product not found', 404);
    }

    const data = this.#allowFields(
      body,
      'name',
      'description',
      'price',
      'category',
      'stock'
    );

    let replacingImage = false;
    if (file) {
      data.image = {
        url: file.path,
        public_id: file.filename,
      };
      replacingImage = true;
    } else if (typeof body.image === 'string' && body.image.trim()) {
      data.image = {
        url: body.image.trim(),
        public_id: null,
      };
      replacingImage = true;
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, data, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (replacingImage && existingProduct.image?.public_id) {
      await destroyCloudinaryImage(existingProduct.image.public_id);
    }

    return updatedProduct;
  }

  async softDeleteProduct(id) {
    const product = await Product.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { returnDocument: 'after' }
    );

    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  async restoreProduct(id) {
    const product = await Product.findOneAndUpdate(
      { _id: id, isDeleted: true },
      { isDeleted: false },
      { returnDocument: 'after' }
    );

    if (!product) {
      throw new AppError('Deleted product not found', 404);
    }
    return product;
  }

  async hardDeleteProduct(id) {
    const product =
      (await Product.findById(id)) ||
      (await Product.findOne({ _id: id, isDeleted: true }));

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    await Product.deleteOne({ _id: id });

    if (product.image?.public_id) {
      await destroyCloudinaryImage(product.image.public_id);
    }

    return product;
  }
}

module.exports = new ProductService();
