const productService = require('./products.service');

const getAllProducts = async (req, res) => {
  const { products, total, page, limit } = await productService.getAllProducts(
    req.query
  );
  res.status(200).json({
    status: 'success',
    results: products.length,
    total,
    page,
    limit,
    data: { products },
  });
};

const getDeletedProducts = async (req, res) => {
  const products = await productService.getDeletedProducts();
  res.status(200).json({
    status: 'success',
    results: products.length,
    data: { products },
  });
};

const getProductStats = async (req, res) => {
  const stats = await productService.getProductStats();
  res.status(200).json({
    status: 'success',
    results: stats.length,
    data: { stats },
  });
};

const getProductById = async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  res.status(200).json({
    status: 'success',
    data: { product },
  });
};

const createProduct = async (req, res) => {
  const product = await productService.createProduct(req.body, req.file);
  res.status(201).json({
    status: 'success',
    data: { product },
  });
};

const updateProduct = async (req, res) => {
  const product = await productService.updateProduct(
    req.params.id,
    req.body,
    req.file
  );
  res.status(200).json({
    status: 'success',
    data: { product },
  });
};

const softDeleteProduct = async (req, res) => {
  const product = await productService.softDeleteProduct(req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'Product soft-deleted successfully',
    data: { product },
  });
};

const restoreProduct = async (req, res) => {
  const product = await productService.restoreProduct(req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'Product restored successfully',
    data: { product },
  });
};

const hardDeleteProduct = async (req, res) => {
  await productService.hardDeleteProduct(req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'Product permanently deleted',
  });
};

module.exports = {
  getAllProducts,
  getDeletedProducts,
  getProductStats,
  getProductById,
  createProduct,
  updateProduct,
  softDeleteProduct,
  restoreProduct,
  hardDeleteProduct,
};
