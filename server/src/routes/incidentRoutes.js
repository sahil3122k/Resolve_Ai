import express from "express";
import { getIncidents, getIncidentById, updateIncidentStatus } from "../controllers/incidentController.js";

const router = express.Router();
router.get("/", getIncidents);
router.get("/:incidentId", getIncidentById);
router.patch("/:incidentId/status", updateIncidentStatus);
export default router;
