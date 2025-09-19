const productModel = require("../models/productModel");

exports.addProduct = async (req, res) => {
  try {
    const { productName, description, price, quantity } = req.body;
    const productExists = await productModel.findOne({ productName });
    //Check if the product exists
    if (productExists) {
      return res.status(400).json({
        message: `${productName} already exists. Please update the quantity instead`,
      });
    }

    const files = req.files;
    console.log(files);
    //Get the paths of the files
    const imagePaths = files.map((element) => element.path);
    console.log(imagePaths);
    //Instantiate the product model
    const product = new productModel({
      productName,
      description,
      price,
      quantity,
      image: imagePaths,
    });

    await product.save();

    res.status(201).json({
      message: "Product created successfully",
      data: product,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.getAll = async (req, res) => {
  try {
    const allProduct = await productModel.find();
    res.status(200).json({
      message: `All products available, the total is ${allProduct.length}`,
      data: allProduct,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.oneProduct = async (req, res) => {
  try {
    const productId = req.params.id;
    //Find ther product in the database by the id
    const product = await productModel.findById(productId);
    //Check if product is found
    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    //Send a success response
    res.status(200).json({
      message: "Product found",
      data: product,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

const fs = require("fs");
exports.updateProduct = async (req, res) => {
  try {
    //Extract the required field from the request body
    const { productName, description, quantity, price } = req.body;
    //Get the product ID
    const productId = req.params.id;
    //Find the product in the database by the id
    const product = await productModel.findById(productId);
    //Check if product is found
    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }
    //Create the product data to be updated
    const data = {
      productName: productName || product.productName,
      description: description || product.description,
      quantity: quantity || product.quantity,
      price: price || product.price,
      image: product.image,
    };
    //Get the old file paths
    const oldFilePaths = product.image;
    //Get the new file paths
    const imagePaths = req.files.map((element) => element.path);
    //Check if a product image is being uploaded
    if (req.files && req.files[0]) {
      oldFilePaths.forEach((element) => {
        const fileCheck = fs.existsSync(element);
        if (fileCheck) {
          fs.unlinkSync(element);
        }
      });
      data.images = imagePaths;
    }
    //Update the product with the provided data
    const updatedProduct = await productModel.findByIdAndUpdate(
      productId,
      data,
      { new: true }
    );
    //Send a success message
    res.status(200).json({
      message: "Product updated successfully",
      data: updatedProduct,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await productModel.findById(productId);
    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }
    //Delete product from the database
    const deletedProduct = await productModel.findByIdAndDelete(productId);
    //Delete the images
    const oldFilePaths = product.image;
    if (oldFilePaths && oldFilePaths.length > 0) {
      oldFilePaths.forEach((element) => {
        if (fs.existsSync(element)) {
          fs.unlinkSync(element);
        }
      });
    }
    //Send a success response
    res.status(200).json({
      message: "Product deleted successfully",
      data: deletedProduct,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.updateProductImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { productName, description, quantity, price } = req.body;

    const product = await productModel.findById(id);
    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const data = {
      productName: productName || product.productName,
      description: description || product.description,
      quantity: quantity || product.quantity,
      price: price || product.price,
      image: product.image,
    };

    if (req.files && req.files.length > 0) {
      const imagePaths = req.files.map((file) => file.path);
      data.images = [...product.image, ...imagePaths];
    }

    // Update the product
    const updatedProduct = await productModel.findByIdAndUpdate(id, data, {
      new: true,
    });

    res.status(200).json({
      message: "Product updated",
      data: updatedProduct,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.updateSpecificFile = async (req, res) => {
  try {
    const { id, index } = req.params;
    const { productName, quantity, description, price } = req.body;

    const product = await productModel.findById(id);
    if (!product) {
      return res.status(404).json({
        message: `product does not exist`,
      });
    }

    const fileindex = parseInt(index, 10);

    if (fileindex < 0 || fileindex >= product.image.length) {
      return res.status(400).json({
        message: `Invalid index`,
      });
    }

    const oldImagePath = product.image[fileindex];
    if (fs.existsSync(oldImagePath)) {
      fs.unlinkSync(oldImagePath);
    }

    product.image[fileindex] = req.files[0].path;

    const data = {
      productName: productName || product.productName,
      quantity: quantity || product.quantity,
      description: description || product.description,
      price: price || product.price,
      image: product.image,
    };

    const updatedProduct = await productModel.findByIdAndUpdate(id, data, {
      new: true,
    });

    res.status(200).json({
      message: `Image at index ${fileindex} updated successfully`,
      data: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
exports.updateMultipleFiles = async (req, res) => {
  try {
    const { id, indexes } = req.params;

    const { productName, quantity, description, price } = req.body;

    const product = await productModel.findById(id);
    if (!product) {
      return res.status(404).json({
        message: "Product does not exist",
      });
    }

    const indexArray = indexes.split(",").map((el) => parseInt(el.trim(), 10));

    const invalidIndex = indexArray.some(
      (el) => el < 0 || el >= product.image.length
    );
    if (invalidIndex) {
      return res.status(400).json({
        message: "Invalid index provided",
      });
    }

    indexArray.forEach((fileIndex, i) => {
      const oldImagePath = product.image[fileIndex];
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }

      if (req.files[i]) {
        product.image[fileIndex] = req.files[i].path;
      }
    });

    const data = {
      productName: req.body?.productName || product.productName,
      quantity: req.body?.quantity || product.quantity,
      description: req.body?.description || product.description,
      price: req.body?.price || product.price,
      image: product.image,
    };

    const updatedProduct = await productModel.findByIdAndUpdate(id, data, {
      new: true,
    });

    return res.status(200).json({
      message: "Selected images updated successfully",
      data: updatedProduct,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
