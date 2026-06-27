const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const newsRoutes = require("./routes/newsRoutes");

app.use("/api", newsRoutes);

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});