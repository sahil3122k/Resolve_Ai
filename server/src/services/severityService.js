const calculateSeverity = ({
    cpu = 0,
    memory = 0,
    latency = 0,
    errorRate = 0,
    anomalyDetected = false
}) => {

    if (
        errorRate >= 0.50 ||
        latency >= 5000 ||
        (
            anomalyDetected &&
            cpu >= 95 &&
            memory >= 90
        )
    ) {
        return "CRITICAL";
    }


    if (
        errorRate >= 0.20 ||
        latency >= 2000 ||
        (
            anomalyDetected &&
            (
                cpu >= 85 ||
                memory >= 85
            )
        )
    ) {
        return "HIGH";
    }


    if (
        errorRate >= 0.05 ||
        latency >= 1000 ||
        cpu >= 75 ||
        memory >= 75
    ) {
        return "MEDIUM";
    }


    return "LOW";
};


export {
    calculateSeverity
};