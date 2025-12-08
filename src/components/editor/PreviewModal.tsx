"use client";

import React, { useState, useEffect, useMemo } from "react";
import { X, Smartphone, Tablet, Monitor, RotateCcw } from "lucide-react";
import { EditorComponent, useEditorStore } from "@/store/useEditorStore";
import { getFrameworkClasses } from "@/lib/framework-utils";
import clsx from "clsx";
import { COMPONENT_REGISTRY } from "@/lib/component-registry";

interface PreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function PreviewModal({ isOpen, onClose }: PreviewModalProps) {
    const { components, functions, canvasSettings } = useEditorStore();
    const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
    const [key, setKey] = useState(0); // To force re-render/reset

    const compiledFunctions = useMemo(() => {
        if (!functions.trim()) return {};

        try {
            // Extract function names to know what to return
            const functionNames = functions.match(/function\s+(\w+)/g)?.map(m => m.replace('function ', '')) || [];
            if (functionNames.length === 0) return {};

            // Create a function that returns an object with all defined functions
            const code = `
                ${functions}
                return { ${functionNames.join(', ')} };
            `;

            // Execute to get the scope object
            const scope = new Function(code)();
            return scope;
        } catch (error) {
            console.error("Failed to compile functions:", error);
            return {};
        }
    }, [functions]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex flex-col bg-background">
            {/* Header */}
            <div className="flex h-14 items-center justify-between border-b border-border bg-card px-4">
                <div className="flex items-center gap-4">
                    <h2 className="font-semibold text-foreground">Preview / Run</h2>
                    <div className="flex items-center gap-1 rounded-md bg-secondary/50 p-1">
                        <button onClick={() => setPreviewMode('desktop')} className={clsx("p-1", previewMode === 'desktop' ? "rounded bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}>
                            <Monitor size={16} />
                        </button>
                        <button onClick={() => setPreviewMode('tablet')} className={clsx("p-1", previewMode === 'tablet' ? "rounded bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}>
                            <Tablet size={16} />
                        </button>
                        <button onClick={() => setPreviewMode('mobile')} className={clsx("p-1", previewMode === 'mobile' ? "rounded bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}>
                            <Smartphone size={16} />
                        </button>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => setKey(k => k + 1)} className="flex items-center gap-2 rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground hover:bg-secondary/80">
                        <RotateCcw size={16} />
                        Reset
                    </button>
                    <button onClick={onClose} className="rounded p-1 hover:bg-secondary text-muted-foreground hover:text-foreground">
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* Preview Window */}
            <div className="flex-1 overflow-auto bg-zinc-100/50 p-8 dark:bg-zinc-950/50 flex justify-center">
                <div
                    key={key}
                    style={{
                        width: previewMode === 'mobile' ? '375px' : previewMode === 'tablet' ? '768px' : '100%',
                        maxWidth: '100%'
                    }}
                    className={clsx(
                        "bg-background shadow-lg min-h-[500px] transition-all duration-300 overflow-hidden",
                        previewMode !== 'desktop' && "rounded-[2rem] border-8 border-zinc-800"
                    )}
                >
                    <div className={clsx("h-full w-full", canvasSettings.framework === 'bootstrap' ? 'container-fluid' : '')}>
                        <PreviewRenderer
                            components={components}
                            framework={canvasSettings.framework}
                            funcs={compiledFunctions}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

// Recursive Preview Renderer
const PreviewRenderer = ({ components, framework, funcs }: { components: EditorComponent[], framework: 'tailwind' | 'bootstrap', funcs: Record<string, Function> }) => {
    return (
        <>
            {components.map(comp => (
                <PreviewComponent key={comp.id} component={comp} framework={framework} funcs={funcs} />
            ))}
        </>
    );
};

const PreviewComponent = ({ component, framework, funcs }: { component: EditorComponent, framework: 'tailwind' | 'bootstrap', funcs: Record<string, Function> }) => {
    const styleProps = { ...component.props };
    const frameworkClasses = getFrameworkClasses(component, framework);
    const isTailwind = framework === 'tailwind';
    const isInline = component.type === 'Button' || component.type === 'Text' || component.type === 'Input' || component.type === 'Image';

    const commonClasses = clsx(
        frameworkClasses,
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

    // Event binding
    const handlers: Record<string, any> = {};
    if (component.props.onClick && funcs[component.props.onClick]) {
        handlers.onClick = (e: any) => {
            e.stopPropagation(); // prevent bubbling issues in preview? maybe not needed
            try {
                funcs[component.props.onClick]();
            } catch (err) {
                console.error(`Error executing ${component.props.onClick}:`, err);
                alert(`Error executing ${component.props.onClick}: ${err}`);
            }
        };
    }

    const wrapperClass = isInline ? "inline-block" : "block w-full";

    const content = (() => {
        switch (component.type) {
            case "Button":
                return (
                    <button
                        className={clsx("rounded px-4 py-2 font-medium",
                            isTailwind && (styleProps.variant === 'primary' ? 'bg-purple-600 text-white hover:bg-purple-700' :
                                styleProps.variant === 'secondary' ? 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100' :
                                    'border border-zinc-200 text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100'),
                            commonClasses)}
                        style={inlineStyles}
                        {...handlers}
                    >
                        {styleProps.text}
                    </button>
                );
            case "Text":
                return (
                    <p className={commonClasses} style={inlineStyles} {...handlers}>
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
                        {...handlers}
                    />
                );
            case "Image":
                return (
                    <img
                        src={styleProps.src}
                        alt={styleProps.alt}
                        className={clsx("w-full h-full", styleProps.radius, styleProps.objectFit, commonClasses)}
                        style={inlineStyles}
                        {...handlers}
                    />
                );
            case "Grid":
                return (
                    <div className={clsx("grid w-full", isTailwind && [styleProps.cols, styleProps.gap], commonClasses)} style={inlineStyles} {...handlers}>
                        <PreviewRenderer components={component.children} framework={framework} funcs={funcs} />
                    </div>
                );
            case "Box":
            case "Card":
            case "Stack":
                return (
                    <div className={clsx("flex", isTailwind && styleProps.shadow ? 'rounded-lg bg-card text-card-foreground border border-border' : '', commonClasses)} style={inlineStyles} {...handlers}>
                        <PreviewRenderer components={component.children} framework={framework} funcs={funcs} />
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
                    )} style={inlineStyles} {...handlers}>
                        {styleProps.text}
                    </Tag>
                );
            case "Divider":
                return <hr className={clsx("my-4 border-t border-border", commonClasses)} style={inlineStyles} />;
            case "Spacer":
                return <div className={commonClasses} style={{ ...inlineStyles, height: styleProps.height || '32px' }} />;
            case "Select":
                return (
                    <div className={clsx("flex flex-col gap-1.5", commonClasses)} style={inlineStyles}>
                        <label className="text-sm font-medium">{styleProps.label}</label>
                        <select className="w-full rounded border border-input bg-background px-3 py-2 text-sm focus:border-purple-500 focus:outline-none" {...handlers}>
                            {styleProps.options?.split(',').map((opt: string) => (
                                <option key={opt.trim()}>{opt.trim()}</option>
                            ))}
                        </select>
                    </div>
                );
            case "Checkbox":
                return (
                    <div className={clsx("flex items-center gap-2", commonClasses)} style={inlineStyles} {...handlers}>
                        <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500" />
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
                        {...handlers}
                    />
                );
            case "Accordion":
                // Basic interactive accordion for preview
                return <PreviewAccordion component={component} commonClasses={commonClasses} inlineStyles={inlineStyles} framework={framework} funcs={funcs} />;
            case "Tabs":
                return <PreviewTabs component={component} commonClasses={commonClasses} inlineStyles={inlineStyles} framework={framework} funcs={funcs} />;
            case "Modal":
                return (
                    <div className={clsx("relative z-50 rounded-lg border border-border bg-background p-6 shadow-xl", commonClasses)} style={inlineStyles} {...handlers}>
                        <h3 className="mb-2 text-lg font-semibold">{styleProps.title}</h3>
                        <div className="text-muted-foreground">
                            <PreviewRenderer components={component.children} framework={framework} funcs={funcs} />
                        </div>
                    </div>
                );
            case "Hero":
                return (
                    <div className={clsx("flex flex-col items-center justify-center rounded-xl p-12 text-center",
                        isTailwind && (styleProps.gradient === 'orange-pink' ? 'bg-gradient-to-br from-orange-400 to-pink-500 text-white' :
                            styleProps.gradient === 'blue-purple' ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white' :
                                'bg-card text-card-foreground border border-border'),
                        commonClasses
                    )} style={inlineStyles} {...handlers}>
                        <h1 className="mb-4 text-4xl font-bold">{styleProps.title}</h1>
                        <p className="mb-8 text-lg opacity-90">{styleProps.subtitle}</p>
                        <button className="rounded-lg bg-white px-6 py-3 font-semibold text-black shadow-lg hover:bg-opacity-90">
                            {styleProps.ctaText}
                        </button>
                    </div>
                );
            case "TabPanel":
                return (
                    <div className={clsx("w-full h-full", commonClasses)} style={inlineStyles}>
                        <PreviewRenderer components={component.children} framework={framework} funcs={funcs} />
                    </div>
                );
            default:
                // Fallback for sections or unknown
                return (
                    <div className={commonClasses} style={inlineStyles} {...handlers}>
                        <PreviewRenderer components={component.children} framework={framework} funcs={funcs} />
                    </div>
                );
        }
    })();

    return (
        <div className={wrapperClass}>
            {content}
        </div>
    );
};

// Interactive components for Preview

const PreviewTabs = ({ component, commonClasses, inlineStyles, framework, funcs }: any) => {
    const [activeTab, setActiveTab] = useState(0);
    const tabs = component.children.length > 0 ? component.children : [];

    return (
        <div className={clsx("w-full", commonClasses)} style={inlineStyles}>
            <div className="flex border-b border-border">
                {tabs.map((child: EditorComponent, index: number) => (
                    <button
                        key={child.id}
                        onClick={() => setActiveTab(index)}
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
                    <PreviewComponent component={tabs[activeTab]} framework={framework} funcs={funcs} />
                ) : (
                    <div className="text-muted-foreground text-sm">No tabs defined</div>
                )}
            </div>
        </div>
    );
}

const PreviewAccordion = ({ component, commonClasses, inlineStyles, framework, funcs }: any) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className={clsx("w-full rounded border border-border bg-card", commonClasses)} style={inlineStyles}>
            <div
                className="flex items-center justify-between border-b border-border px-4 py-3 font-medium cursor-pointer hover:bg-muted/5"
                onClick={() => setIsOpen(!isOpen)}
            >
                {component.props.title}
                <span className="text-muted-foreground">{isOpen ? '-' : '+'}</span>
            </div>
            {isOpen && (
                <div className="p-4 text-sm text-foreground">
                    <PreviewRenderer components={component.children} framework={framework} funcs={funcs} />
                </div>
            )}
        </div>
    );
}
