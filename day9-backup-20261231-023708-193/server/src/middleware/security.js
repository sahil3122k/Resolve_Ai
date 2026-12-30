
import helmet from "helmet";
import rateLimit from "express-rate-limit";


const isHealthRequest = (req) => {

    return (

        req.method === "GET" &&

        [
            "/api/health",
            "/api/ready"
        ].includes(req.path)

    );

};


// Separate rate limiter for monitoring endpoints.

const monitoringLimiter = rateLimit({

    windowMs: 60 * 1000,

    limit: 60,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    skip: (req) => !isHealthRequest(req),

    message: {

        success: false,

        message:
            "Monitoring request limit exceeded. Please try again later."

    }

});


// General application API rate limiter.

const applicationLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 1500,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    skip: isHealthRequest,

    message: {

        success: false,

        message:
            "API request limit exceeded. Please try again later."

    }

});


const securityMiddleware = (app) => {

    // Secure HTTP response headers.

    app.use(helmet());


    // Monitoring requests.

    app.use(monitoringLimiter);


    // Application requests.

    app.use(applicationLimiter);

};


export default securityMiddleware;
