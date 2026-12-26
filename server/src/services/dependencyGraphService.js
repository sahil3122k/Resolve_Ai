
import {
    SERVICE_DEPENDENCIES,
    ALL_SERVICES
} from "../config/serviceDependencies.js";

// Build reverse graph:
// If A depends on B, B has A as a dependent.
const buildReverseGraph = () => {
    const reverseGraph = {};

    for (const service of ALL_SERVICES) {
        reverseGraph[service] = [];
    }

    for (const [service, dependencies] of
        Object.entries(SERVICE_DEPENDENCIES)) {

        for (const dependency of dependencies) {
            if (!reverseGraph[dependency]) {
                throw new Error(
                    `Unknown dependency: ${dependency}`
                );
            }

            reverseGraph[dependency].push(service);
        }
    }

    return reverseGraph;
};

const REVERSE_GRAPH = buildReverseGraph();

// Validate service name.
const validateService = (service) => {
    if (!ALL_SERVICES.includes(service)) {
        throw new Error(
            `Unknown service: ${service}`
        );
    }
};

// Get services directly required by a service.
export const getDirectDependencies = (service) => {
    validateService(service);

    return SERVICE_DEPENDENCIES[service];
};

// Get services that directly depend on a service.
export const getDirectDependents = (service) => {
    validateService(service);

    return REVERSE_GRAPH[service];
};

// Calculate direct and indirect impact.
export const calculateBlastRadius = (failedService) => {
    validateService(failedService);

    const visited = new Set([failedService]);
    const queue = [
        {
            service: failedService,
            depth: 0
        }
    ];

    const directAffected = [];
    const indirectAffected = [];

    while (queue.length > 0) {
        const current = queue.shift();

        const dependents =
            REVERSE_GRAPH[current.service] || [];

        for (const dependent of dependents) {
            if (visited.has(dependent)) {
                continue;
            }

            visited.add(dependent);

            const depth = current.depth + 1;

            if (depth === 1) {
                directAffected.push(dependent);
            } else {
                indirectAffected.push(dependent);
            }

            queue.push({
                service: dependent,
                depth
            });
        }
    }

    return {
        failedService,
        directAffected,
        indirectAffected,
        allAffected: [
            ...directAffected,
            ...indirectAffected
        ],
        blastRadiusCount: visited.size - 1
    };
};

// Return complete graph configuration.
export const getDependencyGraph = () => {
    return Object.entries(SERVICE_DEPENDENCIES)
        .map(([service, dependencies]) => ({
            service,
            dependencies,
            dependents: REVERSE_GRAPH[service]
        }));
};
