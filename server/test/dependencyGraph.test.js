
import {
    getDirectDependencies,
    getDirectDependents,
    calculateBlastRadius,
    getDependencyGraph
} from "../src/services/dependencyGraphService.js";

console.log("\n--- ResolveAI Day 7 Tests ---");

// Test 1: Direct dependencies
console.log(
    "\nTest 1: Order dependencies"
);

console.log(
    getDirectDependencies("order-service")
);

// Test 2: Direct dependents
console.log(
    "\nTest 2: Payment dependents"
);

console.log(
    getDirectDependents("payment-service")
);

// Test 3: Blast radius
console.log(
    "\nTest 3: Payment failure blast radius"
);

console.log(
    JSON.stringify(
        calculateBlastRadius("payment-service"),
        null,
        2
    )
);

// Test 4: API gateway failure
console.log(
    "\nTest 4: API gateway failure blast radius"
);

console.log(
    JSON.stringify(
        calculateBlastRadius("api-gateway"),
        null,
        2
    )
);

// Test 5: Complete graph
console.log(
    "\nTest 5: Dependency graph"
);

console.log(
    JSON.stringify(
        getDependencyGraph(),
        null,
        2
    )
);

// Test 6: Invalid service
console.log(
    "\nTest 6: Invalid service validation"
);

try {
    calculateBlastRadius("unknown-service");
} catch (error) {
    console.log("Expected error:", error.message);
}
