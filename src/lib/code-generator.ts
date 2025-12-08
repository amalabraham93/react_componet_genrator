import { EditorComponent } from "@/store/useEditorStore";
import { getFrameworkClasses } from "./framework-utils";

export const generateCode = (components: EditorComponent[], framework: 'tailwind' | 'bootstrap' = 'tailwind', functionsCode: string = ''): string => {
    const generateComponentJSX = (comps: EditorComponent[], indent = 4): string => {
        return comps.map((comp) => {
            const spaces = " ".repeat(indent);

            // Get framework specific classes
            const className = getFrameworkClasses(comp, framework);

            // Filter and format props
            const props = Object.entries(comp.props)
                .map(([key, value]) => {
                    if (key === 'text' || key === 'content' || key === 'children' || key === 'className' || key === 'title') return '';

                    // Skip style props if using Tailwind/Bootstrap classes
                    if (['width', 'height', 'padding', 'margin', 'backgroundColor', 'color', 'fontSize', 'fontWeight', 'borderRadius', 'gap', 'direction', 'align', 'justify', 'cols', 'shadow', 'variant', 'gradient', 'radius', 'objectFit', 'level'].includes(key)) {
                        if (framework === 'tailwind') {
                            // Keep inline styles for specific pixel values if not handled by classes
                            if ((key === 'width' || key === 'height') && (typeof value === 'string') && (value.endsWith('px') || value.endsWith('%'))) {
                                return `style={{ ${key}: '${value}' }}`;
                            }
                        }
                        return '';
                    }

                    // Handle event handlers (onClick, etc) - bind as function
                    if (key.startsWith('on') && typeof value === 'string' && value) {
                        return `${key}={${value}}`;
                    }

                    // Handle style objects
                    if (key === 'style') return `style={${JSON.stringify(value)}}`;

                    // Handle boolean props
                    if (typeof value === 'boolean') return value ? key : '';

                    return `${key}="${value}"`;
                })
                .filter(Boolean);

            if (className) {
                props.unshift(`className="${className}"`);
            }

            const propsString = props.join(" ");

            let childrenContent = comp.children.length > 0
                ? `\n${generateComponentJSX(comp.children, indent + 2)}\n${spaces}`
                : (comp.props.text || comp.props.content || comp.props.title || "");

            // Custom composite rendering for certain types
            if (comp.type === 'Checkbox') {
                return `${spaces}<div className="flex items-center gap-2">\n${spaces}  <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500" />\n${spaces}  <label className="text-sm font-medium">${comp.props.label || 'Checkbox'}</label>\n${spaces}</div>`;
            }
            if (comp.type === 'Select') {
                const options = comp.props.options?.split(',').map((o: string) => `${spaces}    <option>${o.trim()}</option>`).join('\n') || '';
                return `${spaces}<div className="flex flex-col gap-1.5">\n${spaces}  <label className="text-sm font-medium">${comp.props.label || 'Label'}</label>\n${spaces}  <select className="${className}">${propsString}\n${options}\n${spaces}  </select>\n${spaces}</div>`;
            }

            let tag = getTagForType(comp.type);

            // Dynamic tag for Heading
            if (comp.type === 'Heading') {
                tag = comp.props.level || 'h2';
            }

            const selfClosing = !childrenContent && (tag === 'input' || tag === 'img' || tag === 'hr' || tag === 'br');

            // Special case for Image src/alt
            if (comp.type === 'Image') {
                return `${spaces}<img src="${comp.props.src}" alt="${comp.props.alt}" className="${className}" />`;
            }

            return `${spaces}<${tag} ${propsString}${selfClosing ? ' />' : `>${childrenContent}</${tag}>`}`;
        }).join("\n");
    };

    const jsxContent = generateComponentJSX(components);

    return `import React from 'react';

export default function GeneratedComponent() {
  ${functionsCode ? `\n  ${functionsCode.replace(/\n/g, '\n  ')}\n` : ''}
  return (
    <div className="${framework === 'tailwind' ? 'w-full h-full p-4' : 'container-fluid p-4'}">
${jsxContent}
    </div>
  );
}`;
};

const getTagForType = (type: string): string => {
    switch (type) {
        case 'Box':
        case 'Stack':
        case 'Card':
        case 'Grid':
        case 'Hero':
        case 'Features':
        case 'Pricing':
        case 'FAQ':
        case 'Footer':
        case 'Modal':
        case 'Tabs':
        case 'Accordion':
        case 'Spacer':
        case 'Select': // Handled custom
        case 'Checkbox': // Handled custom
            return 'div';
        case 'Button': return 'button';
        case 'Text': return 'p';
        case 'Heading': return 'h2'; // Dynamic
        case 'Input': return 'input';
        case 'Textarea': return 'textarea';
        case 'Image': return 'img';
        case 'Divider': return 'hr';
        default: return 'div';
    }
};
