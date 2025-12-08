"use client";

import React, { useState } from "react";
import { COMPONENT_REGISTRY, ComponentType } from "@/lib/component-registry";
import { useDraggable } from "@dnd-kit/core";
import * as Icons from "lucide-react";
import { Search } from "lucide-react";

function SidebarItem({ type }: { type: ComponentType }) {
    const component = COMPONENT_REGISTRY[type];
    const Icon = (Icons as any)[component.icon] || Icons.Box;

    const { attributes, listeners, setNodeRef } = useDraggable({
        id: `sidebar-${type}`,
        data: {
            type,
            isSidebar: true,
        },
    });

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            className="flex cursor-grab items-center gap-3 rounded-md border border-transparent p-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground active:cursor-grabbing"
        >
            <Icon size={16} />
            <span>{component.label}</span>
        </div>
    );
}

export default function Sidebar() {
    const [search, setSearch] = useState("");

    return (
        <div className="flex h-full w-64 flex-col border-r border-border bg-card p-4">
            <div className="mb-6">
                <h2 className="mb-4 text-sm font-semibold text-foreground">Components Library</h2>
                <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                </div>
            </div>

            <div className="flex-1 space-y-8 overflow-y-auto pr-2">
                <div>
                    <h3 className="mb-3 text-xs font-medium uppercase text-muted-foreground">Basic</h3>
                    <div className="grid grid-cols-2 gap-2">
                        <SidebarItem type="Text" />
                        <SidebarItem type="Heading" />
                        <SidebarItem type="Button" />
                        <SidebarItem type="Image" />
                        <SidebarItem type="Divider" />
                        <SidebarItem type="Spacer" />
                    </div>
                </div>

                <div>
                    <h3 className="mb-3 text-xs font-medium uppercase text-muted-foreground">Layout</h3>
                    <div className="grid grid-cols-2 gap-2">
                        <SidebarItem type="Box" />
                        <SidebarItem type="Stack" />
                        <SidebarItem type="Grid" />
                        <SidebarItem type="Card" />
                        <SidebarItem type="Tabs" />
                        <SidebarItem type="Accordion" />
                        <SidebarItem type="Modal" />
                    </div>
                </div>

                <div>
                    <h3 className="mb-3 text-xs font-medium uppercase text-muted-foreground">Forms</h3>
                    <div className="grid grid-cols-2 gap-2">
                        <SidebarItem type="Input" />
                        <SidebarItem type="Select" />
                        <SidebarItem type="Checkbox" />
                        <SidebarItem type="Textarea" />
                    </div>
                </div>

                <div>
                    <h3 className="mb-3 text-xs font-medium uppercase text-muted-foreground">Sections</h3>
                    <div className="grid grid-cols-2 gap-2">
                        <SidebarItem type="Hero" />
                        <SidebarItem type="Features" />
                        <SidebarItem type="Pricing" />
                        <SidebarItem type="FAQ" />
                        <SidebarItem type="Footer" />
                    </div>
                </div>
            </div>
        </div>
    );
}
