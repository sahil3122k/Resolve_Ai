import express from "express";

import {
    runInvestigation,
    getLatestInvestigation,
    getInvestigations
} from "../controllers/investigationController.js";

const router = express.Router();

router.get("/", getInvestigations);

router.get("/:incidentId", getLatestInvestigation);

router.post("/:incidentId", runInvestigation);

export default router;