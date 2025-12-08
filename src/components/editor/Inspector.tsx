"use client";

import React, { useState } from "react";
import { useEditorStore } from "@/store/useEditorStore";
import { COMPONENT_REGISTRY } from "@/lib/component-registry";
import { X } from "lucide-react";
import CodePreview from "./CodePreview";
import clsx from "clsx";

export default function Inspector() {
    const { components, selectedId, selectComponent, updateComponent, removeComponent, functions } = useEditorStore();
    const [activeTab, setActiveTab] = useState<'properties' | 'layout' | 'style' | 'events'>('properties');

    const getFunctionNames = (code: string) => {
        const matches = code.match(/function\s+(\w+)/g);
        return matches ? matches.map(m => m.replace('function ', '')) : [];
    };

    const functionNames = getFunctionNames(functions);

    const findComponent = (comps: any[], id: string): any => {
        for (const comp of comps) {
            if (comp.id === id) return comp;
            if (comp.children.length > 0) {
                const found = findComponent(comp.children, id);
                if (found) return found;
            }
        }
        return null;
    };

    const selectedComponent = selectedId ? findComponent(components, selectedId) : null;

    if (!selectedComponent) {
        return (
            <div className="flex w-80 flex-col border-l border-border bg-card p-4">
                <div className="flex h-full items-center justify-center text-muted-foreground">
                    <p>Select a component to edit</p>
                </div>
            </div>
        );
    }

    const definition = COMPONENT_REGISTRY[selectedComponent.type as keyof typeof COMPONENT_REGISTRY];

    const handleChange = (name: string, value: any) => {
        updateComponent(selectedComponent.id, { [name]: value });
    };

    const InputGroup = ({ label, value, onChange, placeholder = "auto" }: any) => (
        <div>
            <span className="text-[11px] text-muted-foreground block mb-1.5">{label}</span>
            <input
                type="text"
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
        </div>
    );

    const ColorPicker = ({ label, value, onChange }: any) => (
        <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{label}</span>
            <div className="flex items-center gap-2">
                <div className="h-6 w-6 overflow-hidden rounded-full border border-input shadow-sm relative">
                    <input
                        type="color"
                        value={value?.startsWith('#') ? value : '#ffffff'}
                        onChange={(e) => onChange(e.target.value)}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                    <div className="h-full w-full" style={{ backgroundColor: value || '#fff' }} />
                </div>
                <input
                    type="text"
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-24 rounded border border-input bg-background px-2 py-1 text-xs font-mono focus:border-primary focus:outline-none"
                />
            </div>
        </div>
    );



    return (
        <div className="flex w-80 flex-col border-l border-border bg-card">
            <div className="flex items-center justify-between border-b border-border p-4">
                <h2 className="font-semibold text-foreground">Inspector</h2>
                <button onClick={() => selectComponent(null)} className="text-muted-foreground hover:text-foreground">
                    <X size={16} />
                </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border">
                {['properties', 'layout', 'style', 'events'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={clsx(
                            "flex-1 py-3 text-xs font-medium capitalize",
                            activeTab === tab ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Component Info */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-muted-foreground">Component</span>
                    </div>
                    <div className="rounded border border-border bg-secondary/50 p-2 text-sm font-medium text-foreground">
                        {definition.label}
                    </div>
                </div>

                {activeTab === 'properties' && (
                    <div className="space-y-4">
                        {(selectedComponent.type === 'Text' || selectedComponent.type === 'Heading' || selectedComponent.type === 'Button' || selectedComponent.type === 'Input' || selectedComponent.type === 'Accordion' || selectedComponent.type === 'Modal' || selectedComponent.type === 'Hero') && (
                            <div className="space-y-2">
                                <label className="text-xs font-semibold uppercase text-muted-foreground">Content / Text</label>
                                <textarea
                                    rows={3}
                                    value={selectedComponent.props.content || selectedComponent.props.text || selectedComponent.props.title || ''}
                                    onChange={(e) => {
                                        const key = selectedComponent.props.hasOwnProperty('content') ? 'content' :
                                            selectedComponent.props.hasOwnProperty('text') ? 'text' : 'title';
                                        handleChange(key, e.target.value);
                                    }}
                                    className="w-full resize-none rounded border border-input bg-background p-2 text-sm focus:border-primary focus:outline-none"
                                />
                            </div>
                        )}
                        {/* Dynamic Props based on Registry */}
                        {definition.props.filter(p => !['width', 'height', 'padding', 'margin', 'backgroundColor', 'color', 'content', 'text', 'title', 'onClick', 'fontSize', 'fontWeight', 'borderRadius', 'shadow', 'gap', 'cols'].includes(p.name)).map(prop => (
                            <div key={prop.name} className="space-y-1">
                                <label className="text-xs text-muted-foreground">{prop.label}</label>
                                {prop.type === 'select' ? (
                                    <select
                                        value={selectedComponent.props[prop.name] || ''}
                                        onChange={(e) => handleChange(prop.name, e.target.value)}
                                        className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
                                    >
                                        {prop.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                    </select>
                                ) : (
                                    <input
                                        type="text"
                                        value={selectedComponent.props[prop.name] || ''}
                                        onChange={(e) => handleChange(prop.name, e.target.value)}
                                        className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'layout' && (
                    <div className="space-y-6">
                        <div className="space-y-4">
                            <label className="text-xs font-semibold uppercase text-muted-foreground">Dimensions</label>
                            <div className="grid grid-cols-2 gap-4">
                                <InputGroup label="Width" value={selectedComponent.props.width} onChange={(v: string) => handleChange('width', v)} />
                                <InputGroup label="Height" value={selectedComponent.props.height} onChange={(v: string) => handleChange('height', v)} />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="text-xs font-semibold uppercase text-muted-foreground">Spacing</label>
                            <div className="grid grid-cols-2 gap-4">
                                <InputGroup label="Padding" value={selectedComponent.props.padding} onChange={(v: string) => handleChange('padding', v)} />
                                <InputGroup label="Margin" value={selectedComponent.props.margin} onChange={(v: string) => handleChange('margin', v)} />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="text-xs font-semibold uppercase text-muted-foreground">Display</label>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-[11px] text-muted-foreground block mb-1.5">Gap</span>
                                    <input type="text" value={selectedComponent.props.gap || ''} onChange={(e) => handleChange('gap', e.target.value)} placeholder="e.g. 4" className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm" />
                                </div>
                                {(selectedComponent.type === 'Grid') && (
                                    <div>
                                        <span className="text-[11px] text-muted-foreground block mb-1.5">Columns</span>
                                        <select value={selectedComponent.props.cols || ''} onChange={(e) => handleChange('cols', e.target.value)} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm">
                                            <option value="grid-cols-1">1 Col</option>
                                            <option value="grid-cols-2">2 Cols</option>
                                            <option value="grid-cols-3">3 Cols</option>
                                            <option value="grid-cols-4">4 Cols</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'style' && (
                    <div className="space-y-6">
                        {/* Typography */}
                        <div className="space-y-4">
                            <label className="text-xs font-semibold uppercase text-muted-foreground">Typography</label>
                            <div className="grid grid-cols-2 gap-4">
                                <InputGroup label="Size (Tailwind)" value={selectedComponent.props.fontSize} onChange={(v: string) => handleChange('fontSize', v)} placeholder="text-lg" />
                                <div>
                                    <span className="text-[11px] text-muted-foreground block mb-1.5">Weight</span>
                                    <select value={selectedComponent.props.fontWeight || ''} onChange={(e) => handleChange('fontWeight', e.target.value)} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm">
                                        <option value="">Default</option>
                                        <option value="font-normal">Normal</option>
                                        <option value="font-medium">Medium</option>
                                        <option value="font-bold">Bold</option>
                                    </select>
                                </div>
                                <div>
                                    <span className="text-[11px] text-muted-foreground block mb-1.5">Align</span>
                                    <select value={selectedComponent.props.align || ''} onChange={(e) => handleChange('align', e.target.value)} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm">
                                        <option value="text-left">Left</option>
                                        <option value="text-center">Center</option>
                                        <option value="text-right">Right</option>
                                    </select>
                                </div>
                            </div>
                            <ColorPicker label="Text Color" value={selectedComponent.props.color} onChange={(v: string) => handleChange('color', v)} />
                        </div>

                        {/* Appearance */}
                        <div className="space-y-4">
                            <label className="text-xs font-semibold uppercase text-muted-foreground">Appearance</label>
                            <div className="space-y-3">
                                <ColorPicker label="Background" value={selectedComponent.props.backgroundColor} onChange={(v: string) => handleChange('backgroundColor', v)} />

                                <div>
                                    <span className="text-[11px] text-muted-foreground block mb-1.5">Gradient</span>
                                    <select value={selectedComponent.props.gradient || 'none'} onChange={(e) => handleChange('gradient', e.target.value)} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm">
                                        <option value="none">None</option>
                                        <option value="orange-pink">Orange &rarr; Pink</option>
                                        <option value="blue-purple">Blue &rarr; Purple</option>
                                        <option value="green-teal">Green &rarr; Teal</option>
                                    </select>
                                </div>

                                <InputGroup label="Border Radius" value={selectedComponent.props.borderRadius || selectedComponent.props.radius} onChange={(v: string) => handleChange(selectedComponent.props.radius ? 'radius' : 'borderRadius', v)} placeholder="rounded-lg" />

                                <div>
                                    <span className="text-[11px] text-muted-foreground block mb-1.5">Shadow</span>
                                    <select value={selectedComponent.props.shadow || ''} onChange={(e) => handleChange('shadow', e.target.value)} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm">
                                        <option value="">None</option>
                                        <option value="shadow-sm">Small</option>
                                        <option value="shadow-md">Medium</option>
                                        <option value="shadow-lg">Large</option>
                                        <option value="shadow-xl">Extra Large</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'events' && (
                    <div className="space-y-6">
                        <div className="space-y-4">
                            <label className="text-xs font-semibold uppercase text-muted-foreground">Event Handlers</label>
                            <div className="space-y-2">
                                <label className="text-xs text-muted-foreground">OnClick Function</label>
                                <select
                                    value={selectedComponent.props.onClick || ''}
                                    onChange={(e) => handleChange('onClick', e.target.value)}
                                    className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
                                >
                                    <option value="">-- Select Function --</option>
                                    {functionNames.map(name => (
                                        <option key={name} value={name}>{name}</option>
                                    ))}
                                </select>
                                <p className="text-[10px] text-muted-foreground">
                                    Define functions in the Functions Panel.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-8 border-t border-border pt-4">
                    <button
                        onClick={() => removeComponent(selectedComponent.id)}
                        className="w-full rounded bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/20 mb-4"
                    >
                        Delete Component
                    </button>

                    <div className="border-t border-border pt-4">
                        <CodePreview />
                    </div>
                </div>
            </div>
        </div>
    );
}
