
import { useEffect, useMemo } from "react";

import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    useNodesState
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import ServiceNode from "./ServiceNode";

import GraphLegend from "./GraphLegend";

import {
    buildGraphElements,
    IMPACT_COLORS
} from "../../utils/graphUtils";

const nodeTypes = {
    serviceNode: ServiceNode
};

export default function DependencyGraph({
    graph,
    selectedService,
    blastRadius,
    onServiceSelect
}) {

    const elements = useMemo(() => {
        return buildGraphElements(
            graph,
            selectedService,
            blastRadius
        );
    }, [
        graph,
        selectedService,
        blastRadius
    ]);

    const [nodes, setNodes, onNodesChange] =
        useNodesState(elements.nodes);

    useEffect(() => {

        setNodes(previousNodes => {

            const previousPositions = new Map(
                previousNodes.map(node => [
                    node.id,
                    node.position
                ])
            );

            return elements.nodes.map(node => ({
                ...node,

                position:
                    previousPositions.get(node.id) ||
                    node.position
            }));
        });

    }, [elements, setNodes]);

    return (
        <section className="bg-[#111c30] border border-slate-800 rounded-xl overflow-hidden">

            <div className="p-5 border-b border-slate-800">

                <h2 className="text-lg font-semibold text-white">
                    Service Topology
                </h2>

                <p className="text-xs text-slate-500 mt-2">
                    Select a service to analyze its
                    potential failure impact.
                </p>

            </div>

            <div className="h-[600px] w-full bg-[#080d19]">

                <ReactFlow
                    nodes={nodes}
                    edges={elements.edges}
                    nodeTypes={nodeTypes}
                    onNodesChange={onNodesChange}

                    onNodeClick={(_, node) =>
                        onServiceSelect(node.id)
                    }

                    fitView

                    fitViewOptions={{
                        padding: 0.2
                    }}

                    minZoom={0.2}
                    maxZoom={2}

                    nodesDraggable={true}
                    nodesConnectable={false}
                    elementsSelectable={true}
                    deleteKeyCode={null}

                    colorMode="dark"
                >

                    <Background
                        color="#334155"
                        gap={20}
                        size={1}
                    />

                    <Controls />

                    <MiniMap
                        pannable
                        zoomable

                        nodeColor={node =>
                            IMPACT_COLORS[node.data?.impact] ||
                            "#64748b"
                        }

                        maskColor="rgba(2, 6, 23, 0.65)"

                        style={{
                            backgroundColor: "#111c30"
                        }}
                    />

                </ReactFlow>

            </div>

            <div className="p-5 border-t border-slate-800">
                <GraphLegend />

                <p className="text-xs text-slate-500 mt-3">
                    Arrows point from a service to the
                    service it depends on.
                </p>
            </div>

        </section>
    );
}
