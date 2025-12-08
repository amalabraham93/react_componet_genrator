"use client";

import React, { useEffect, useState } from "react";
import { useEditorStore, EditorComponent } from "@/store/useEditorStore";
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";

import { generateCode } from "@/lib/code-generator";

export default function CodePreview() {
    const { components, canvasSettings } = useEditorStore();
    const [code, setCode] = useState("");

    useEffect(() => {
        const generated = generateCode(components, canvasSettings.framework);
        setCode(generated);
        Prism.highlightAll();
    }, [components, canvasSettings.framework]);

    return (
        <div className="flex h-full flex-col bg-[#1e1e1e] text-white">
            <div className="border-b border-zinc-800 p-4">
                <h2 className="font-semibold">Code Preview</h2>
            </div>
            <pre className="flex-1 overflow-auto p-4 text-sm">
                <code className="language-jsx">{code}</code>
            </pre>
        </div>
    );
}
