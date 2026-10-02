const ML_SERVICE_URL =
    process.env.ML_SERVICE_URL || "http://localhost:8000";

const ML_REQUEST_TIMEOUT = 5000;


const requestMLService = async (
    endpoint,
    payload
) => {
    const controller = new AbortController();

    const timeout = setTimeout(
        () => controller.abort(),
        ML_REQUEST_TIMEOUT
    );

    try {
        const response = await fetch(
            `${ML_SERVICE_URL}${endpoint}`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(payload),

                signal: controller.signal
            }
        );

        let data;

        try {
            data = await response.json();
        } catch {
            throw new Error(
                "ML service returned invalid JSON"
            );
        }

        if (!response.ok) {
            throw new Error(
                data.detail ||
                data.message ||
                `ML service request failed with status ${response.status}`
            );
        }

        return data;
    } catch (error) {
        if (error.name === "AbortError") {
            throw new Error(
                "ML service request timed out"
            );
        }

        throw error;
    } finally {
        clearTimeout(timeout);
    }
};


const trainModel = async (samples) => {
    return requestMLService(
        "/train",
        {
            samples
        }
    );
};


const detectAnomalies = async (samples) => {
    return requestMLService(
        "/anomaly",
        {
            samples
        }
    );
};


const detectAnomaly = async (sample) => {
    return requestMLService(
        "/anomaly",
        {
            samples: [sample]
        }
    );
};


export {
    trainModel,
    detectAnomalies,
    detectAnomaly
};