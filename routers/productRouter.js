const router = require("express").Router();
const upload = require("../middleware/multer");
const {
  addProduct,
  getAll,
  oneProduct,
  updateProduct,
  deleteProduct,
  updateProductImage,
  updateSpecificFile,
  updateMultipleFiles,
} = require("../controllers/productController");

router.post("/product", upload.array("images", 4), addProduct);
router.get("/product", getAll);
router.get("/product/:id", oneProduct);
router.patch("/product/:id", upload.array("images", 4), updateProduct);
router.patch(
  "/productImage/:id",
  upload.array("images", 4),
  updateProductImage
);
router.patch(
  "/productImage/:id/:index",
  upload.array("images", 4),
  updateSpecificFile
);
router.patch(
  "/product/:id/:indexes",
  upload.array("images", 4),
  updateMultipleFiles
);
router.delete("/product/:id", deleteProduct);

module.exports = router;
