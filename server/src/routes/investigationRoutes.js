import express from "express";
import { runInvestigation } from "../controllers/investigationController.js";

const router = express.Router();

router.post("/:incidentId", runInvestigation);

export default router;