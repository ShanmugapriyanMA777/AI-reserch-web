"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Network,
  Loader2,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileText,
  Lightbulb,
  Layers,
} from "lucide-react";

type Node = {
  id: number;
  label: string;
  type: string;
  x: number;
  y: number;
  size: number;
  cluster?: string | null;
  documentId?: number | null;
};

type Edge = {
  id: number;
  source: number;
  target: number;
  label?: string | null;
  weight: number;
};

const CLUSTER_COLORS = [
  "#8344ff",
  "#d4a849",
  "#566a91",
  "#10b981",
  "#ef4444",
  "#3b82f6",
  "#f59e0b",
  "#ec4899",
];

export default function KnowledgeGraphPage() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [loading, setLoading] = useState(true);
  const [building, setBuilding] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredNode, setHoveredNode] = useState<Node | null>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  const fetchGraph = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/knowledge-graph");
      const data = await res.json();
      setNodes(data.nodes || []);
      setEdges(data.edges || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGraph();
  }, [fetchGraph]);

  const buildGraph = async () => {
    setBuilding(true);
    try {
      await fetch("/api/knowledge-graph", { method: "POST" });
      await fetchGraph();
    } catch (err) {
      console.error(err);
    } finally {
      setBuilding(false);
    }
  };

  const getColorForCluster = (cluster: string | null | undefined, index: number) => {
    if (!cluster) return CLUSTER_COLORS[0];
    const hash = cluster.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    return CLUSTER_COLORS[hash % CLUSTER_COLORS.length];
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((z) => Math.max(0.3, Math.min(3, z + delta)));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === svgRef.current || (e.target as Element).tagName === "svg") {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Simple force-directed layout positioning
  const positionedNodes = nodes.map((n, i) => {
    if (n.x !== 0 || n.y !== 0) return n;
    const angle = (i / Math.max(1, nodes.length)) * 2 * Math.PI;
    const radius = 200;
    return {
      ...n,
      x: Math.cos(angle) * radius + 400,
      y: Math.sin(angle) * radius + 300,
    };
  });

  const documentCount = nodes.filter((n) => n.type === "document").length;
  const conceptCount = nodes.filter((n) => n.type === "concept").length;
  const clusters = new Set(nodes.map((n) => n.cluster).filter(Boolean)).size;

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
              <Network className="h-3.5 w-3.5" />
              Knowledge Graph
            </div>
            <h1 className="text-3xl font-bold text-ink-900">
              Visual relationship map
            </h1>
            <p className="mt-1 text-ink-600">
              Explore concepts and connections across your research.
            </p>
          </div>
          <button
            onClick={buildGraph}
            disabled={building}
            className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:opacity-50"
          >
            {building ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {building ? "Building..." : "Rebuild Graph"}
          </button>
        </div>

        {/* Stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-4">
          <StatCard
            icon={FileText}
            label="Documents"
            value={documentCount}
            color="from-blue-500 to-cyan-600"
          />
          <StatCard
            icon={Lightbulb}
            label="Concepts"
            value={conceptCount}
            color="from-amber-500 to-orange-600"
          />
          <StatCard
            icon={Network}
            label="Connections"
            value={edges.length}
            color="from-violet-500 to-purple-600"
          />
          <StatCard
            icon={Layers}
            label="Clusters"
            value={clusters}
            color="from-emerald-500 to-teal-600"
          />
        </div>

        {/* Graph */}
        <div className="academic-card relative overflow-hidden rounded-2xl bg-gradient-to-br from-ink-50 to-white">
          {loading ? (
            <div className="flex h-[600px] items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-ink-400" />
            </div>
          ) : nodes.length === 0 ? (
            <div className="flex h-[600px] flex-col items-center justify-center text-center">
              <Network className="h-12 w-12 text-ink-300" />
              <p className="mt-3 text-ink-500">No graph data yet</p>
              <button
                onClick={buildGraph}
                disabled={building}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-600 disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" />
                Build Knowledge Graph
              </button>
            </div>
          ) : (
            <>
              <svg
                ref={svgRef}
                viewBox="0 0 800 600"
                className="h-[600px] w-full"
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                style={{ cursor: isDragging ? "grabbing" : "grab" }}
              >
                <defs>
                  {CLUSTER_COLORS.map((color, i) => (
                    <radialGradient
                      key={i}
                      id={`node-grad-${i}`}
                      cx="50%"
                      cy="50%"
                      r="50%"
                    >
                      <stop offset="0%" stopColor={color} stopOpacity="0.9" />
                      <stop offset="100%" stopColor={color} stopOpacity="0.4" />
                    </radialGradient>
                  ))}
                </defs>

                <g
                  transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}
                  style={{ transformOrigin: "400px 300px" }}
                >
                  {/* Edges */}
                  {edges.map((edge) => {
                    const source = positionedNodes.find((n) => n.id === edge.source);
                    const target = positionedNodes.find((n) => n.id === edge.target);
                    if (!source || !target) return null;
                    return (
                      <line
                        key={edge.id}
                        x1={source.x}
                        y1={source.y}
                        x2={target.x}
                        y2={target.y}
                        stroke="#94a3b8"
                        strokeOpacity={0.3}
                        strokeWidth={Math.max(0.5, edge.weight * 0.8)}
                      />
                    );
                  })}

                  {/* Nodes */}
                  {positionedNodes.map((node, i) => {
                    const colorIdx = node.type === "document" ? 0 : 1;
                    const color = getColorForCluster(node.cluster, i);
                    const isHovered = hoveredNode?.id === node.id;
                    const isSelected = selectedNode?.id === node.id;

                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.x},${node.y})`}
                        onMouseEnter={() => setHoveredNode(node)}
                        onMouseLeave={() => setHoveredNode(null)}
                        onClick={() => setSelectedNode(node)}
                        style={{ cursor: "pointer" }}
                      >
                        {(isHovered || isSelected) && (
                          <circle
                            r={node.size / 2 + 6}
                            fill={color}
                            fillOpacity={0.2}
                            className="animate-pulse"
                          />
                        )}
                        <circle
                          r={node.size / 2}
                          fill={node.type === "document" ? color : `url(#node-grad-${colorIdx + 2})`}
                          stroke={color}
                          strokeWidth={2}
                        />
                        <text
                          textAnchor="middle"
                          dy={node.size / 2 + 14}
                          fontSize={node.type === "document" ? 11 : 9}
                          fontWeight={node.type === "document" ? 600 : 400}
                          fill="#34405a"
                          style={{ pointerEvents: "none" }}
                        >
                          {node.label.length > 20
                            ? node.label.slice(0, 20) + "..."
                            : node.label}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Controls */}
              <div className="absolute right-4 top-4 flex flex-col gap-1 rounded-xl border border-ink-200 bg-white/90 p-1 shadow-sm backdrop-blur">
                <button
                  onClick={() => setZoom((z) => Math.min(3, z + 0.2))}
                  className="rounded-lg p-2 text-ink-600 hover:bg-ink-100"
                  title="Zoom in"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setZoom((z) => Math.max(0.3, z - 0.2))}
                  className="rounded-lg p-2 text-ink-600 hover:bg-ink-100"
                  title="Zoom out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  onClick={resetView}
                  className="rounded-lg p-2 text-ink-600 hover:bg-ink-100"
                  title="Reset view"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>

              {/* Node info */}
              {selectedNode && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute bottom-4 left-4 max-w-xs rounded-xl border border-ink-200 bg-white/95 p-4 shadow-lg backdrop-blur"
                >
                  <div className="mb-1 flex items-center gap-2">
                    {selectedNode.type === "document" ? (
                      <FileText className="h-4 w-4 text-accent-600" />
                    ) : (
                      <Lightbulb className="h-4 w-4 text-gold-500" />
                    )}
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                      {selectedNode.type}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-ink-900">
                    {selectedNode.label}
                  </div>
                  {selectedNode.cluster && (
                    <div className="mt-1 text-xs text-ink-500">
                      Cluster: {selectedNode.cluster}
                    </div>
                  )}
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="mt-2 text-xs text-accent-600 hover:underline"
                  >
                    Close
                  </button>
                </motion.div>
              )}

              {/* Legend */}
              <div className="absolute bottom-4 right-4 rounded-xl border border-ink-200 bg-white/95 p-3 text-xs shadow-lg backdrop-blur">
                <div className="mb-2 font-semibold text-ink-700">Legend</div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-accent-500" />
                    <span className="text-ink-600">Document</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-gold-500" />
                    <span className="text-ink-600">Concept</span>
                  </div>
                </div>
                <div className="mt-2 border-t border-ink-100 pt-2 text-[10px] text-ink-500">
                  Drag to pan · Scroll to zoom
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="academic-card rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold text-ink-900">{value}</div>
          <div className="mt-0.5 text-xs font-medium text-ink-500">{label}</div>
        </div>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${color} shadow-md`}
        >
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>
    </div>
  );
}
