import express from "express";

import {
    trainMLModel
} from "../controllers/mlController.js";


const router = express.Router();


router.post(
    "/train",
    trainMLModel
);


export default router;