"use client";

import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Canvas from "./Canvas";
import Inspector from "./Inspector";
import { DndContext, DragOverlay, useSensor, useSensors, PointerSensor, DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { useEditorStore } from "@/store/useEditorStore";
import { ComponentType, COMPONENT_REGISTRY } from "@/lib/component-registry";
import ThemeToggle from "../ThemeToggle";
import { Play, Download, Smartphone, Tablet, Monitor, Undo, Redo, Code2 } from "lucide-react";
import * as Icons from "lucide-react";

import PreviewModal from "./PreviewModal";
import ExportModal from "./ExportModal";
import FunctionsPanel from "./FunctionsPanel";

function DragItem({ type }: { type: ComponentType | null }) {
    if (!type) return null;
    const component = COMPONENT_REGISTRY[type];
    if (!component) return null;

    const Icon = (Icons as any)[component.icon] || Icons.Box;

    return (
        <div className="flex cursor-grabbing items-center gap-2 rounded-md border border-primary bg-background px-4 py-2 shadow-xl ring-1 ring-primary/20">
            <Icon size={16} />
            <span className="font-medium text-foreground">{component.label}</span>
        </div>
    );
}

export default function EditorLayout() {
    const { addComponent, canvasSettings, setCanvasMode, setFramework, undo, redo, components } = useEditorStore();
    const [activeDragType, setActiveDragType] = useState<ComponentType | null>(null);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [isFunctionsPanelOpen, setIsFunctionsPanelOpen] = useState(false);
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

    return (
        <DndContext
            sensors={sensors}
            onDragStart={(event: DragStartEvent) => {
                setActiveDragType(event.active.data.current?.type as ComponentType);
            }}
            onDragEnd={(event: DragEndEvent) => {
                const { active, over } = event;
                setActiveDragType(null);

                if (!over) return;

                const activeId = active.id as string;
                const overId = over.id as string;

                if (activeId === overId) return;

                const isNewComponent = !components.find(c => c.id === activeId);

                if (isNewComponent) {
                    const type = active.data.current?.type as ComponentType;
                    if (type) {
                        const parentId = overId === "canvas-root" ? undefined : overId;
                        addComponent(type, parentId);
                    }
                }
            }}
        >
            <div className="flex h-screen flex-col bg-background text-foreground">
                <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4">
                    <div className="flex items-center gap-4">
                        <span className="font-bold text-lg text-primary">Rapid UI</span>
                        <div className="flex items-center gap-1 rounded-md bg-secondary/50 p-1">
                            <button onClick={() => setCanvasMode('desktop')} className={canvasSettings.mode === 'desktop' ? 'rounded bg-background p-1 shadow-sm' : 'p-1 hover:text-foreground text-muted-foreground'}>
                                <Monitor size={16} />
                            </button>
                            <button onClick={() => setCanvasMode('tablet')} className={canvasSettings.mode === 'tablet' ? 'rounded bg-background p-1 shadow-sm' : 'p-1 hover:text-foreground text-muted-foreground'}>
                                <Tablet size={16} />
                            </button>
                            <button onClick={() => setCanvasMode('mobile')} className={canvasSettings.mode === 'mobile' ? 'rounded bg-background p-1 shadow-sm' : 'p-1 hover:text-foreground text-muted-foreground'}>
                                <Smartphone size={16} />
                            </button>
                        </div>
                        <div className="flex items-center gap-1">
                            <button onClick={undo} className="rounded p-1.5 hover:bg-secondary text-muted-foreground hover:text-foreground">
                                <Undo size={16} />
                            </button>
                            <button onClick={redo} className="rounded p-1.5 hover:bg-secondary text-muted-foreground hover:text-foreground">
                                <Redo size={16} />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        <button onClick={() => setIsFunctionsPanelOpen(true)} className="flex items-center gap-2 rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground hover:bg-secondary/80">
                            <Code2 size={16} />
                            Functions
                        </button>
                        <button onClick={() => setIsPreviewModalOpen(true)} className="flex items-center gap-2 rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground hover:bg-secondary/80">
                            <Play size={16} />
                            Run
                        </button>
                        <button onClick={() => setIsExportModalOpen(true)} className="flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                            <Download size={16} />
                            Export
                        </button>
                    </div>
                </header>

                {/* Main Editor Area */}
                <div className="flex flex-1 overflow-hidden">
                    <Sidebar />
                    <Canvas />
                    <Inspector />
                </div>
            </div>

            <DragOverlay>
                <DragItem type={activeDragType} />
            </DragOverlay>

            <ExportModal
                isOpen={isExportModalOpen}
                onClose={() => setIsExportModalOpen(false)}
                components={components}
                framework={canvasSettings.framework}
            />
            <FunctionsPanel
                isOpen={isFunctionsPanelOpen}
                onClose={() => setIsFunctionsPanelOpen(false)}
            />
            <PreviewModal
                isOpen={isPreviewModalOpen}
                onClose={() => setIsPreviewModalOpen(false)}
            />
        </DndContext >
    );
}
