"use client";

import React, { useRef, useEffect } from "react";
import { useEditorStore, EditorComponent } from "@/store/useEditorStore";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import clsx from "clsx";
import { COMPONENT_REGISTRY } from "@/lib/component-registry";
import { GripVertical } from "lucide-react";

// Resizable Handle Component
// Resizable Handle Component
const ResizeHandle = ({
    id,
    onResize,
    onResizeStart,
    onResizeEnd
}: {
    id: string,
    onResize: (w: string, h: string) => void,
    onResizeStart: () => void,
    onResizeEnd: () => void
}) => {
    const handleRef = useRef<HTMLDivElement>(null);
    const onResizeRef = useRef(onResize);
    const onResizeStartRef = useRef(onResizeStart);
    const onResizeEndRef = useRef(onResizeEnd);

    // Update refs when props change
    useEffect(() => {
        onResizeRef.current = onResize;
        onResizeStartRef.current = onResizeStart;
        onResizeEndRef.current = onResizeEnd;
    }, [onResize, onResizeStart, onResizeEnd]);

    useEffect(() => {
        const handle = handleRef.current;
        if (!handle) return;

        let startX = 0;
        let startY = 0;
        let startWidth = 0;
        let startHeight = 0;

        const onMouseDown = (e: MouseEvent) => {
            e.stopPropagation();
            e.preventDefault();
            const parent = handle.parentElement;
            if (!parent) return;

            startX = e.clientX;
            startY = e.clientY;
            startWidth = parent.offsetWidth;
            startHeight = parent.offsetHeight;

            // Notify start
            onResizeStartRef.current();

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        };

        const onMouseMove = (e: MouseEvent) => {
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            onResizeRef.current(`${startWidth + dx}px`, `${startHeight + dy}px`);
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            // Notify end
            onResizeEndRef.current();
        };

        handle.addEventListener('mousedown', onMouseDown);
        return () => {
            handle.removeEventListener('mousedown', onMouseDown);
        };
    }, []); // Empty dependency array - effect runs once

    return (
        <div
            ref={handleRef}
            className="absolute bottom-0 right-0 h-4 w-4 cursor-se-resize rounded-br bg-purple-500 z-50"
        />
    );
};

// Sortable Wrapper
const SortableComponent = ({ component }: { component: EditorComponent }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: component.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} className="relative group">
            {/* Drag Handle */}
            <div {...attributes} {...listeners} className="absolute left-2 top-2 z-50 cursor-move opacity-0 group-hover:opacity-100 bg-white/80 p-1 rounded shadow-sm border border-border">
                <GripVertical size={14} className="text-muted-foreground" />
            </div>
            <ComponentRenderer component={component} />
        </div>
    );
};

import { getFrameworkClasses } from "@/lib/framework-utils";

// Recursive renderer for components
const ComponentRenderer = ({ component }: { component: EditorComponent }) => {
    const { selectComponent, selectedId, updateComponent, canvasSettings } = useEditorStore();
    const def = COMPONENT_REGISTRY[component.type];

    const styleProps = { ...component.props };
    const isSelected = selectedId === component.id;
    const isTailwind = canvasSettings.framework === 'tailwind';

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        selectComponent(component.id);
    };



    const frameworkClasses = getFrameworkClasses(component, canvasSettings.framework);

    const isInline = component.type === 'Button' || component.type === 'Text' || component.type === 'Input' || component.type === 'Image';
    const wrapperClasses = clsx(
        "relative transition-all duration-200",
        isInline ? "inline-block" : "block w-full",
        isSelected && "ring-2 ring-purple-500 ring-offset-2 ring-offset-transparent z-10"
    );

    const commonClasses = clsx(
        "relative transition-all duration-200",
        frameworkClasses,
        // Apply Tailwind utilities only if framework is tailwind
        isTailwind && [
            styleProps.width,
            styleProps.height,
            styleProps.padding,
            styleProps.fontSize,
            styleProps.shadow,
            styleProps.gap,
            styleProps.direction,
            styleProps.align,
            styleProps.cols
        ]
    );

    // Inline styles for properties that might not map directly to classes or for precise control
    const inlineStyles = {
        width: styleProps.width?.endsWith('px') || styleProps.width?.endsWith('%') ? styleProps.width : undefined,
        height: styleProps.height?.endsWith('px') || styleProps.height?.endsWith('%') ? styleProps.height : undefined,
        padding: !isTailwind ? styleProps.padding : undefined,
        margin: styleProps.margin,
        backgroundColor: styleProps.backgroundColor,
        color: styleProps.color,
        fontSize: !isTailwind ? styleProps.fontSize : undefined,
        borderRadius: styleProps.borderRadius,
        gap: !isTailwind ? styleProps.gap : undefined,
        flexDirection: !isTailwind ? styleProps.direction : undefined,
        alignItems: !isTailwind ? styleProps.align : undefined,
    };

    const content = (() => {
        switch (component.type) {
            case "Button":
                return (
                    <button className={clsx("rounded px-4 py-2 font-medium",
                        isTailwind && (styleProps.variant === 'primary' ? 'bg-purple-600 text-white hover:bg-purple-700' :
                            styleProps.variant === 'secondary' ? 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100' :
                                'border border-zinc-200 text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100'),
                        commonClasses
                    )} style={inlineStyles} onClick={handleClick}>
                        {styleProps.text}
                    </button>
                );
            case "Text":
                return (
                    <p className={commonClasses} style={inlineStyles} onClick={handleClick}>
                        {styleProps.content}
                    </p>
                );
            case "Input":
                return (
                    <input
                        type={styleProps.type}
                        placeholder={styleProps.placeholder}
                        className={clsx("rounded border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-purple-500 focus:outline-none", commonClasses)}
                        style={inlineStyles}
                        onClick={handleClick}
                        readOnly
                    />
                );
            case "Hero":
                return (
                    <div className={clsx("flex flex-col items-center justify-center rounded-xl p-12 text-center",
                        isTailwind && (styleProps.gradient === 'orange-pink' ? 'bg-gradient-to-br from-orange-400 to-pink-500 text-white' :
                            styleProps.gradient === 'blue-purple' ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white' :
                                'bg-card text-card-foreground border border-border'),
                        commonClasses
                    )} style={inlineStyles} onClick={handleClick}>
                        <h1 className="mb-4 text-4xl font-bold">{styleProps.title}</h1>
                        <p className="mb-8 text-lg opacity-90">{styleProps.subtitle}</p>
                        <button className="rounded-lg bg-white px-6 py-3 font-semibold text-black shadow-lg hover:bg-opacity-90">
                            {styleProps.ctaText}
                        </button>
                    </div>
                );
            case "Grid":
                return (
                    <div className={clsx("grid w-full", isTailwind && [styleProps.cols, styleProps.gap], commonClasses)} style={inlineStyles} onClick={handleClick}>
                        {component.children.length === 0 ? (
                            [...Array(Number(styleProps.cols?.split('-')[2] || 2))].map((_, i) => (
                                <div key={i} className="flex h-32 items-center justify-center rounded border border-dashed border-border bg-muted/20 text-xs text-muted-foreground">
                                    Grid Item {i + 1}
                                </div>
                            ))
                        ) : (
                            component.children.map((child) => (
                                <ComponentRenderer key={child.id} component={child} />
                            ))
                        )}
                    </div>
                );
            case "Box":
            case "Card":
            case "Stack":
                return (
                    <div className={clsx("flex", isTailwind && styleProps.shadow ? 'rounded-lg bg-card text-card-foreground border border-border' : '', commonClasses)} style={inlineStyles} onClick={handleClick}>
                        {component.children.length === 0 ? (
                            <div className="flex h-full w-full items-center justify-center rounded border border-dashed border-border p-4 text-xs text-muted-foreground">
                                Empty {component.type}
                            </div>
                        ) : (
                            component.children.map((child) => (
                                <ComponentRenderer key={child.id} component={child} />
                            ))
                        )}
                    </div>
                );
            default:
                return (
                    <div className="flex p-4 border border-dashed border-border rounded text-muted-foreground" style={inlineStyles} onClick={handleClick}>
                        {component.type} Component (Placeholder)
                    </div>
                );
            case "Heading":
                const Tag = styleProps.level as keyof JSX.IntrinsicElements || 'h2';
                return (
                    <Tag className={clsx("font-bold",
                        styleProps.level === 'h1' ? 'text-4xl' :
                            styleProps.level === 'h2' ? 'text-3xl' :
                                styleProps.level === 'h3' ? 'text-2xl' : 'text-xl',
                        styleProps.align,
                        commonClasses
                    )} style={inlineStyles} onClick={handleClick}>
                        {styleProps.text}
                    </Tag>
                );
            case "Image":
                return (
                    <img
                        src={styleProps.src}
                        alt={styleProps.alt}
                        className={clsx("w-full h-full", styleProps.radius, styleProps.objectFit, commonClasses)}
                        style={inlineStyles}
                        onClick={handleClick}
                    />
                );
            case "Divider":
                return <hr className={clsx("my-4 border-t border-border", commonClasses)} style={inlineStyles} onClick={handleClick} />;
            case "Spacer":
                return <div className={commonClasses} style={{ ...inlineStyles, height: styleProps.height || '32px' }} onClick={handleClick} />;
            case "Select":
                return (
                    <div className={clsx("flex flex-col gap-1.5", commonClasses)} style={inlineStyles} onClick={handleClick}>
                        <label className="text-sm font-medium">{styleProps.label}</label>
                        <select className="w-full rounded border border-input bg-background px-3 py-2 text-sm focus:border-purple-500 focus:outline-none">
                            {styleProps.options?.split(',').map((opt: string) => (
                                <option key={opt.trim()}>{opt.trim()}</option>
                            ))}
                        </select>
                    </div>
                );
            case "Checkbox":
                return (
                    <div className={clsx("flex items-center gap-2", commonClasses)} style={inlineStyles} onClick={handleClick}>
                        <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500" readOnly />
                        <label className="text-sm font-medium">{styleProps.label}</label>
                    </div>
                );
            case "Textarea":
                return (
                    <textarea
                        rows={styleProps.rows}
                        placeholder={styleProps.placeholder}
                        className={clsx("w-full rounded border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-purple-500 focus:outline-none", commonClasses)}
                        style={inlineStyles}
                        onClick={handleClick}
                        readOnly
                    />
                );
            case "Accordion":
                return (
                    <div className={clsx("w-full rounded border border-border bg-card", commonClasses)} style={inlineStyles} onClick={handleClick}>
                        <div className="flex items-center justify-between border-b border-border px-4 py-3 font-medium">
                            {styleProps.title}
                            <span className="text-muted-foreground">+</span>
                        </div>
                        <div className="p-4 text-sm text-muted-foreground">
                            Accordion Content (Drop content here in future)
                        </div>
                    </div>
                );
            case "Tabs":
                const [activeTab, setActiveTab] = React.useState(0);
                // Ensure there are children to avoid errors
                const tabs = component.children.length > 0 ? component.children : [];

                return (
                    <div className={clsx("w-full", commonClasses)} style={inlineStyles} onClick={handleClick}>
                        <div className="flex border-b border-border">
                            {tabs.map((child, index) => (
                                <button
                                    key={child.id}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveTab(index);
                                        useEditorStore.getState().selectComponent(child.id);
                                    }}
                                    className={clsx(
                                        "px-4 py-2 text-sm font-medium transition-colors hover:text-foreground",
                                        activeTab === index
                                            ? "border-b-2 border-purple-500 text-purple-600"
                                            : "text-muted-foreground"
                                    )}
                                >
                                    {child.props.title || `Tab ${index + 1}`}
                                </button>
                            ))}
                        </div>
                        <div className="p-4 rounded-b border border-t-0 border-border bg-card min-h-[100px]">
                            {tabs[activeTab] ? (
                                <ComponentRenderer component={tabs[activeTab]} />
                            ) : (
                                <div className="text-muted-foreground text-sm">No tabs defined</div>
                            )}
                        </div>
                    </div>
                );
            case "TabPanel":
                // TabPanel is rendered differently when inside Tabs vs standalone (if ever)
                // When called via Tabs renderer above, it renders recursively.
                // But we should style it as an invisible container (block) that holds content.
                return (
                    <div className={clsx("w-full h-full", commonClasses)} style={inlineStyles} onClick={handleClick}>
                        {component.children.length === 0 ? (
                            <div className="flex h-full w-full items-center justify-center rounded border border-dashed border-border p-8 text-xs text-muted-foreground bg-secondary/20">
                                Drop content here for {styleProps.title}
                            </div>
                        ) : (
                            component.children.map((child) => (
                                <ComponentRenderer key={child.id} component={child} />
                            ))
                        )}
                    </div>
                );
            case "Modal":
                return (
                    <div className={clsx("relative z-50 rounded-lg border border-border bg-background p-6 shadow-xl", commonClasses)} style={inlineStyles} onClick={handleClick}>
                        <h3 className="mb-2 text-lg font-semibold">{styleProps.title}</h3>
                        <p className="text-muted-foreground">Modal content area</p>
                    </div>
                );
        }
    })();

    const handleResizeStart = () => {
        useEditorStore.getState().addToHistory();
    };

    const handleResize = (width: string, height: string) => {
        updateComponent(component.id, { width, height }, false); // Don't save history on every pixel
    };

    const handleResizeEnd = () => {
        // History already saved at start, and final state is in store.
        // Nothing to do here unless we want to coalesce updates.
    };

    return (
        <div className={wrapperClasses}>
            {content}
            {isSelected && (
                <ResizeHandle
                    id={component.id}
                    onResize={handleResize}
                    onResizeStart={handleResizeStart}
                    onResizeEnd={handleResizeEnd}
                />
            )}
        </div>
    );
};

export default function Canvas() {
    const { components, canvasSettings, selectComponent } = useEditorStore();
    const { setNodeRef } = useDroppable({
        id: "canvas-root",
    });

    return (
        <div className="flex flex-1 flex-col bg-secondary/30 dark:bg-black/50 overflow-hidden relative">
            {/* Rulers (Visual Only) */}
            <div className="h-6 w-full border-b border-border bg-background text-[10px] text-muted-foreground flex items-end px-2">
                <span className="mr-12">0</span> <span className="mr-12">100</span> <span className="mr-12">200</span> <span className="mr-12">300</span>
            </div>
            <div className="absolute left-0 top-6 h-full w-6 border-r border-border bg-background text-[10px] text-muted-foreground flex flex-col items-end py-2">
                <span className="mb-12">0</span> <span className="mb-12">100</span>
            </div>

            {/* Canvas Area */}
            <div className="flex flex-1 items-start justify-center overflow-auto p-12" onClick={() => selectComponent(null)}>
                <div
                    ref={setNodeRef}
                    style={{ width: canvasSettings.width }}
                    className={clsx(
                        "min-h-[800px] transition-all duration-300 relative",
                        "bg-background shadow-sm",
                        canvasSettings.mode === 'mobile' ? 'rounded-[3rem] border-8 border-zinc-800' : 'rounded-lg border border-border'
                    )}
                >
                    {/* Grid Background */}
                    <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
                        style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                    </div>

                    <div className="h-full w-full p-8 relative z-0">
                        {components.length === 0 ? (
                            <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
                                <p>Drag components here</p>
                            </div>
                        ) : (
                            <SortableContext items={components.map(c => c.id)} strategy={verticalListSortingStrategy}>
                                {components.map((comp) => (
                                    <SortableComponent key={comp.id} component={comp} />
                                ))}
                            </SortableContext>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
