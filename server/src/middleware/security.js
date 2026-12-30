import helmet from "helmet";
import rateLimit from "express-rate-limit";

const isRead = (req) => req.method === "GET" || req.method === "HEAD";
const isMonitor = (req) => isRead(req) && ["/api/health", "/api/ready"].includes(req.path.replace(/\/$/, "").toLowerCase());
const common = {
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message: "Too many requests. Please try again later." }
};

// Local MVP defaults. Keep rate limits; separate health checks from API reads
// and write operations so polling cannot consume the write quota.
const securityMiddleware = (app) => {
    app.use(helmet());
    app.use(rateLimit({
        ...common,
        windowMs: 60 * 1000,
        limit: 30,
        skip: (req) => !isMonitor(req)
    }));
    app.use(rateLimit({
        ...common,
        windowMs: 15 * 60 * 1000,
        limit: 600,
        skip: (req) => !isRead(req) || isMonitor(req)
    }));
    app.use(rateLimit({
        ...common,
        windowMs: 15 * 60 * 1000,
        limit: 100,
        skip: (req) => isRead(req) || req.method === "OPTIONS"
    }));
};

export default securityMiddleware;
