
import express from "express";

import {
    runInvestigation,
    getLatestInvestigation,
    getInvestigations
} from "../controllers/investigationController.js";

const router = express.Router();

// Retrieve investigation history.
router.get("/", getInvestigations);

// Retrieve the latest investigation for an incident.
router.get("/:incidentId", getLatestInvestigation);

// Run a new AI investigation.
router.post("/:incidentId", runInvestigation);

export default router;

