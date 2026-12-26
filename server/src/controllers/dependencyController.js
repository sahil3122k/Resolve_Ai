
import {
    getDependencyGraph,
    calculateBlastRadius
} from "../services/dependencyGraphService.js";

// GET /api/dependencies
export const getDependencies = (req, res) => {
    try {
        const graph = getDependencyGraph();

        return res.status(200).json({
            success: true,
            message: "Service dependency graph retrieved",
            data: graph
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve dependency graph",
            error: error.message
        });
    }
};

// GET /api/dependencies/:service/blast-radius
export const getBlastRadius = (req, res) => {
    try {
        const { service } = req.params;

        const result = calculateBlastRadius(service);

        return res.status(200).json({
            success: true,
            message: "Blast radius calculated successfully",
            data: result
        });
    } catch (error) {
        if (error.message.startsWith("Unknown service:")) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to calculate blast radius",
            error: error.message
        });
    }
};