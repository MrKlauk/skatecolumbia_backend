const express = require("express");
const cors = require("cors");
const Joi = require("joi");
const multer = require("multer");
const mongoose = require("mongoose");
const app = express();
app.use(express.static("public"));
app.use(express.json());
app.use(cors());

mongoose
  .connect("mongodb+srv://rangerklauk_db_user:Nation123@skatecolumbia.08gtnxr.mongodb.net/")
  .then(() => console.log("Connected to mongodb..."))
  .catch((err) => console.error("could not connect to mongodb...", err));

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "./public/images");
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    },
});

const upload = multer({ storage: storage });

const cardSchema = new mongoose.Schema({
    category: String,
    title: String,
    img_name: String,
    tag1: String,
    tag2: String,
    description: String,
    rating: Number,
    location: String,
    tips: [String],
    address: String,
    hours: String,
    brands: [String],
    services: [String],
    prerequisites: [String],
    mistakes: [String],
    steps: [String],
});

const Card = mongoose.model("Card", cardSchema);

app.get("/api/cards", async (req, res) => {
    const cards = await Card.find();
    res.send(cards);
});

app.post("/api/cards", upload.single("img"), async (req, res) => {
    const result = validateSpot(req.body);

    if (result.error) {
        return res.status(400).send(result.error.details[0].message);
    }

    const spot = new Card({
        category: "spot",
        title: req.body.title,
        tag1: req.body.tag1,
        tag2: req.body.tag2,
        description: req.body.description,
        rating: parseInt(req.body.rating),
        location: req.body.location,
        tips: [],
    });

    if (req.file) {
        spot.img_name = req.file.filename;
    } else {
        spot.img_name = req.body.img_name;
    }

    const newSpot = await spot.save();
    res.status(200).send(newSpot);
});

app.put("/api/cards/:id", upload.single("img"), async (req, res) => {
    const result = validateSpot(req.body);

    if (result.error) {
        return res.status(400).send(result.error.details[0].message);
    }

    const spot = await Card.findById(req.params.id);

    if (!spot) {
        return res.status(404).send("Card with given id was not found");
    }

    spot.title = req.body.title;
    spot.tag1 = req.body.tag1;
    spot.tag2 = req.body.tag2;
    spot.description = req.body.description;
    spot.rating = parseInt(req.body.rating);
    spot.location = req.body.location;

    if (req.file) {
        spot.img_name = req.file.filename;
    }

    await spot.save();
    res.status(200).send(spot);
});

app.delete("/api/cards/:id", async (req, res) => {
    const spot = await Card.findByIdAndDelete(req.params.id);

    if (!spot) {
        return res.status(404).send("Card with given id was not found");
    }

    res.status(200).send(spot);
});

const validateSpot = (spot) => {
    const schema = Joi.object({
        _id: Joi.allow(""),
        title: Joi.string().min(3).max(100).required(),
        img_name: Joi.string().allow(""),
        tag1: Joi.string().required(),
        tag2: Joi.string().required(),
        description: Joi.string().min(10).required(),
        rating: Joi.number().min(1).max(5).required(),
        location: Joi.string().required(),
    });

    return schema.validate(spot);
};

app.listen(3001, () => {
    console.log("Server is up n' running");
});