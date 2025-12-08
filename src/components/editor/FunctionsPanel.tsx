"use client";

import React, { useState } from "react";
import { useEditorStore } from "@/store/useEditorStore";
import { X, Save, Play } from "lucide-react";
import clsx from "clsx";

export default function FunctionsPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { functions, setFunctions } = useEditorStore();
    const [code, setCode] = useState(functions);
    const [status, setStatus] = useState<string>("");

    const handleSave = () => {
        setFunctions(code);
        setStatus("Saved!");
        setTimeout(() => setStatus(""), 2000);
    };

    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="flex h-[80vh] w-[800px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
                <div className="flex items-center justify-between border-b border-border px-4 py-3 bg-secondary/30">
                    <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <Play size={16} className="text-purple-500" />
                        Functions Editor
                    </h2>
                    <div className="flex items-center gap-2">
                        {status && <span className="text-xs text-green-500 mr-2">{status}</span>}
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-1.5 rounded bg-purple-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-purple-700"
                        >
                            <Save size={14} />
                            Save
                        </button>
                        <button onClick={onClose} className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground">
                            <X size={16} />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-hidden relative">
                    <textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        className="h-full w-full resize-none border-none bg-[#1e1e1e] p-4 font-mono text-sm text-zinc-100 focus:outline-none"
                        spellCheck={false}
                    />
                    <div className="absolute bottom-4 right-4 bg-black/50 text-xs text-zinc-400 px-2 py-1 rounded pointer-events-none">
                        Javascript
                    </div>
                </div>

                <div className="border-t border-border bg-secondary/30 px-4 py-3 text-xs text-muted-foreground">
                    Define functions here using <code className="rounded bg-secondary px-1 text-foreground">function name() {'{...}'}</code> syntax.
                    These will be exported with your component and can be assigned to event handlers.
                </div>
            </div>
        </div>
    );
}
