"use client";

import React, { useState, useEffect } from "react";
import { X, Copy, Download, Check } from "lucide-react";
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";
import { EditorComponent, useEditorStore } from "@/store/useEditorStore";
import { generateCode } from "@/lib/code-generator";

interface ExportModalProps {
    isOpen: boolean;
    onClose: () => void;
    components: EditorComponent[];
    framework: 'tailwind' | 'bootstrap';
}

export default function ExportModal({ isOpen, onClose, components, framework }: ExportModalProps) {
    const [code, setCode] = useState("");
    const [copied, setCopied] = useState(false);
    const { functions } = useEditorStore();

    useEffect(() => {
        if (isOpen) {
            const generated = generateCode(components, framework, functions);
            setCode(generated);
            // Small timeout to ensure DOM is ready for Prism
            setTimeout(() => Prism.highlightAll(), 0);
        }
    }, [isOpen, components, framework]);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        const dataStr = "data:text/javascript;charset=utf-8," + encodeURIComponent(code);
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "GeneratedComponent.jsx");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="flex h-[600px] w-[800px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-zinc-900">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Export Code</h2>
                    <button onClick={onClose} className="rounded p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                        <X size={20} className="text-zinc-500" />
                    </button>
                </div>

                {/* Code Area */}
                <div className="relative flex-1 overflow-hidden bg-[#1e1e1e]">
                    <div className="absolute right-4 top-4 z-10">
                        <button
                            onClick={handleCopy}
                            className="flex items-center gap-2 rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                        >
                            {copied ? <Check size={14} /> : <Copy size={14} />}
                            {copied ? "Copied!" : "Copy JSX"}
                        </button>
                    </div>
                    <pre className="h-full overflow-auto p-6 text-sm">
                        <code className="language-jsx">{code}</code>
                    </pre>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
                    <span className="text-xs text-zinc-500">Exporting as React + {framework === 'tailwind' ? 'Tailwind' : 'Bootstrap'}</span>
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="rounded px-4 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                        >
                            Close
                        </button>
                        <button
                            onClick={handleDownload}
                            className="flex items-center gap-2 rounded bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            <Download size={16} />
                            Download .jsx
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
