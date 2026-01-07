const express = require("express");
require("dotenv").config({ path: "../.env" });

const app = express();
app.use(express.json());

app.use("/", require("./routes"));

app.listen(process.env.PORT, () => {
  console.log(`Backend running on port ${process.env.PORT}`);
});