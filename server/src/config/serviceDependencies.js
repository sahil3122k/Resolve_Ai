
export const SERVICE_DEPENDENCIES = {
    "api-gateway": [
        "order-service",
        "auth-service"
    ],

    "order-service": [
        "payment-service",
        "inventory-service"
    ],

    "payment-service": [],

    "inventory-service": [],

    "auth-service": []
};

export const ALL_SERVICES = Object.keys(
    SERVICE_DEPENDENCIES
);
