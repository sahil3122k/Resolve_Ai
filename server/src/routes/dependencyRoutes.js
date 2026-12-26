
import express from "express";

import {
    getDependencies,
    getBlastRadius
} from "../controllers/dependencyController.js";

const router = express.Router();

// Get complete dependency graph
router.get("/", getDependencies);

// Calculate blast radius
router.get("/:service/blast-radius", getBlastRadius);

export default router;