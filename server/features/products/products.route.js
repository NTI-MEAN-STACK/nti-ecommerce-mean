const express = require('express');
const productController = require('./products.controller');
const auth = require('../../middlewares/authMiddleware');
const restrictTo = require('../../middlewares/restrictTo');
const validate = require('../../middlewares/validate');
const { upload, uploadToCloudinary } = require('../../middlewares/upload');
const {
  addProductSchema,
  editProductSchema,
} = require('../../validations/products.validation');

const router = express.Router();

// Static routes MUST be defined before '/:id'
router.get(
  '/deleted-products',
  auth,
  restrictTo('admin'),
  productController.getDeletedProducts
);
router.get('/get-stats', productController.getProductStats);

router
  .route('/')
  .get(productController.getAllProducts)
  .post(
    auth,
    restrictTo('admin'),
    upload.single('image'),
    validate(addProductSchema),
    uploadToCloudinary('products'),
    productController.createProduct
  );

router
  .route('/:id')
  .get(productController.getProductById)
  .patch(
    auth,
    restrictTo('admin'),
    upload.single('image'),
    validate(editProductSchema),
    uploadToCloudinary('products'),
    productController.updateProduct
  )
  .delete(auth, restrictTo('admin'), productController.softDeleteProduct);

router.patch(
  '/:id/restore',
  auth,
  restrictTo('admin'),
  productController.restoreProduct
);

router.delete(
  '/:id/hard',
  auth,
  restrictTo('admin'),
  productController.hardDeleteProduct
);

module.exports = router;
