const express = require("express");
require("./config/database");
const app = express();
const productRouter = require("./routers/productRouter");
app.use(express.json());
app.use(productRouter);
const port = process.env.PORT || 5555;
app.listen(port, () => {
  console.log(`Server is listening on port: ${port}`);
});
