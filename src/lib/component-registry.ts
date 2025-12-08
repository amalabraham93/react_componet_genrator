import { ReactNode } from 'react';

export type ComponentType =
    | 'Box' | 'Button' | 'Text' | 'Heading' | 'Image' | 'Divider' | 'Spacer'
    | 'Input' | 'Select' | 'Checkbox' | 'Textarea'
    | 'Card' | 'Stack' | 'Grid' | 'Accordion' | 'Modal' | 'Tabs' | 'TabPanel'
    | 'Hero' | 'Features' | 'Pricing' | 'FAQ' | 'Footer';

export interface ComponentProp {
    name: string;
    type: 'text' | 'number' | 'color' | 'select' | 'boolean';
    label: string;
    options?: string[]; // For select type
    defaultValue?: any;
}

export interface ComponentDefinition {
    type: ComponentType;
    label: string;
    icon: string; // Lucide icon name
    props: ComponentProp[];
    defaultProps: Record<string, any>;
}

export const COMPONENT_REGISTRY: Record<ComponentType, ComponentDefinition> = {
    Box: {
        type: 'Box',
        label: 'Box',
        icon: 'Square',
        props: [
            { name: 'width', type: 'text', label: 'Width', defaultValue: 'w-full' },
            { name: 'height', type: 'text', label: 'Height', defaultValue: 'h-32' },
            { name: 'backgroundColor', type: 'color', label: 'Background', defaultValue: 'bg-gray-100' },
            { name: 'padding', type: 'text', label: 'Padding', defaultValue: 'p-4' },
        ],
        defaultProps: {
            width: 'w-full',
            height: 'h-32',
            backgroundColor: 'bg-gray-100',
            padding: 'p-4',
        },
    },
    Stack: {
        type: 'Stack',
        label: 'Stack',
        icon: 'Layers',
        props: [
            { name: 'direction', type: 'select', label: 'Direction', options: ['flex-row', 'flex-col'], defaultValue: 'flex-col' },
            { name: 'gap', type: 'text', label: 'Gap', defaultValue: 'gap-4' },
            { name: 'align', type: 'select', label: 'Align', options: ['items-start', 'items-center', 'items-end'], defaultValue: 'items-start' },
        ],
        defaultProps: {
            direction: 'flex-col',
            gap: 'gap-4',
            align: 'items-start',
        },
    },
    Grid: {
        type: 'Grid',
        label: 'Grid',
        icon: 'Grid',
        props: [
            { name: 'cols', type: 'select', label: 'Columns', options: ['grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4'], defaultValue: 'grid-cols-2' },
            { name: 'gap', type: 'text', label: 'Gap', defaultValue: 'gap-4' },
        ],
        defaultProps: {
            cols: 'grid-cols-2',
            gap: 'gap-4',
        },
    },
    Button: {
        type: 'Button',
        label: 'Button',
        icon: 'MousePointerClick',
        props: [
            { name: 'text', type: 'text', label: 'Text', defaultValue: 'Click Me' },
            { name: 'variant', type: 'select', label: 'Variant', options: ['primary', 'secondary', 'outline'], defaultValue: 'primary' },
            { name: 'onClick', type: 'text', label: 'On Click Function', defaultValue: '' },
        ],
        defaultProps: {
            text: 'Click Me',
            variant: 'primary',
            onClick: '',
        },
    },
    Text: {
        type: 'Text',
        label: 'Text',
        icon: 'Type',
        props: [
            { name: 'content', type: 'text', label: 'Content', defaultValue: 'Hello World' },
            { name: 'fontSize', type: 'select', label: 'Size', options: ['text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl'], defaultValue: 'text-base' },
            { name: 'color', type: 'color', label: 'Color', defaultValue: 'text-black' },
        ],
        defaultProps: {
            content: 'Hello World',
            fontSize: 'text-base',
            color: 'text-black',
        },
    },
    Input: {
        type: 'Input',
        label: 'Input',
        icon: 'FormInput',
        props: [
            { name: 'placeholder', type: 'text', label: 'Placeholder', defaultValue: 'Enter text...' },
            { name: 'type', type: 'select', label: 'Type', options: ['text', 'password', 'email'], defaultValue: 'text' },
        ],
        defaultProps: {
            placeholder: 'Enter text...',
            type: 'text',
        },
    },
    Card: {
        type: 'Card',
        label: 'Card',
        icon: 'LayoutTemplate',
        props: [
            { name: 'padding', type: 'text', label: 'Padding', defaultValue: 'p-6' },
            { name: 'shadow', type: 'select', label: 'Shadow', options: ['shadow-sm', 'shadow-md', 'shadow-lg'], defaultValue: 'shadow-md' },
        ],
        defaultProps: {
            padding: 'p-6',
            shadow: 'shadow-md',
        },
    },
    Modal: {
        type: 'Modal',
        label: 'Modal',
        icon: 'AppWindow',
        props: [
            { name: 'title', type: 'text', label: 'Title', defaultValue: 'Modal Title' },
        ],
        defaultProps: {
            title: 'Modal Title',
        },
    },
    Tabs: {
        type: 'Tabs',
        label: 'Tabs',
        icon: 'Folder',
        props: [
            { name: 'defaultValue', type: 'text', label: 'Default Value', defaultValue: 'tab1' },
            { name: 'width', type: 'text', label: 'Width', defaultValue: 'w-full' },
        ],
        defaultProps: {
            defaultValue: 'tab1',
            width: 'w-full',
        },
    },
    TabPanel: {
        type: 'TabPanel',
        label: 'Tab Panel',
        icon: 'Square',
        props: [
            { name: 'title', label: 'Tab Title', type: 'text', defaultValue: 'New Tab' },
            { name: 'padding', label: 'Padding', type: 'text', defaultValue: 'p-4' },
        ],
        defaultProps: {
            title: 'New Tab',
            padding: 'p-4',
            width: 'w-full',
            height: 'h-full',
        }
    },
    Hero: {
        type: 'Hero',
        label: 'Hero Section',
        icon: 'MonitorPlay',
        props: [
            { name: 'title', type: 'text', label: 'Title', defaultValue: 'Welcome to our app' },
            { name: 'subtitle', type: 'text', label: 'Subtitle', defaultValue: 'Create ideal mindset for novice panels' },
            { name: 'ctaText', type: 'text', label: 'CTA Text', defaultValue: 'Get started' },
            { name: 'gradient', type: 'select', label: 'Gradient', options: ['none', 'orange-pink', 'blue-purple'], defaultValue: 'orange-pink' },
        ],
        defaultProps: {
            title: 'Welcome to our app',
            subtitle: 'Create ideal mindset for novice panels',
            ctaText: 'Get started',
            gradient: 'orange-pink',
        },
    },
    Features: {
        type: 'Features',
        label: 'Features',
        icon: 'List',
        props: [],
        defaultProps: {},
    },
    Pricing: {
        type: 'Pricing',
        label: 'Pricing',
        icon: 'DollarSign',
        props: [],
        defaultProps: {},
    },
    FAQ: {
        type: 'FAQ',
        label: 'FAQ',
        icon: 'HelpCircle',
        props: [],
        defaultProps: {},
    },
    Footer: {
        type: 'Footer',
        label: 'Footer',
        icon: 'PanelBottom',
        props: [],
        defaultProps: {},
    },
    Heading: {
        type: 'Heading',
        label: 'Heading',
        icon: 'Heading',
        props: [
            { name: 'text', type: 'text', label: 'Text', defaultValue: 'Heading' },
            { name: 'level', type: 'select', label: 'Level', options: ['h1', 'h2', 'h3', 'h4'], defaultValue: 'h2' },
            { name: 'align', type: 'select', label: 'Align', options: ['text-left', 'text-center', 'text-right'], defaultValue: 'text-left' },
            { name: 'color', type: 'color', label: 'Color', defaultValue: 'text-black' },
        ],
        defaultProps: {
            text: 'Heading',
            level: 'h2',
            align: 'text-left',
            color: 'text-black',
        },
    },
    Image: {
        type: 'Image',
        label: 'Image',
        icon: 'Image',
        props: [
            { name: 'src', type: 'text', label: 'Image URL', defaultValue: 'https://placehold.co/600x400' },
            { name: 'alt', type: 'text', label: 'Alt Text', defaultValue: 'Image' },
            { name: 'radius', type: 'select', label: 'Radius', options: ['none', 'rounded', 'rounded-lg', 'rounded-full'], defaultValue: 'rounded-lg' },
            { name: 'objectFit', type: 'select', label: 'Object Fit', options: ['object-cover', 'object-contain'], defaultValue: 'object-cover' },
        ],
        defaultProps: {
            src: 'https://placehold.co/600x400',
            alt: 'Image',
            radius: 'rounded-lg',
            objectFit: 'object-cover',
        },
    },
    Divider: {
        type: 'Divider',
        label: 'Divider',
        icon: 'Minus',
        props: [],
        defaultProps: {},
    },
    Spacer: {
        type: 'Spacer',
        label: 'Spacer',
        icon: 'MoveVertical',
        props: [
            { name: 'height', type: 'text', label: 'Height', defaultValue: 'h-8' },
        ],
        defaultProps: {
            height: 'h-8',
        },
    },
    Select: {
        type: 'Select',
        label: 'Select',
        icon: 'ChevronDown',
        props: [
            { name: 'label', type: 'text', label: 'Label', defaultValue: 'Choose an option' },
            { name: 'options', type: 'text', label: 'Options (comma sep)', defaultValue: 'Option 1, Option 2, Option 3' },
        ],
        defaultProps: {
            label: 'Choose an option',
            options: 'Option 1, Option 2, Option 3',
        },
    },
    Checkbox: {
        type: 'Checkbox',
        label: 'Checkbox',
        icon: 'CheckSquare',
        props: [
            { name: 'label', type: 'text', label: 'Label', defaultValue: 'Check me' },
        ],
        defaultProps: {
            label: 'Check me',
        },
    },
    Textarea: {
        type: 'Textarea',
        label: 'Textarea',
        icon: 'FileText',
        props: [
            { name: 'placeholder', type: 'text', label: 'Placeholder', defaultValue: 'Enter description...' },
            { name: 'rows', type: 'number', label: 'Rows', defaultValue: 4 },
        ],
        defaultProps: {
            placeholder: 'Enter description...',
            rows: 4,
        },
    },
    Accordion: {
        type: 'Accordion',
        label: 'Accordion',
        icon: 'GalleryVertical',
        props: [
            { name: 'title', type: 'text', label: 'Title', defaultValue: 'Accordion Title' },
        ],
        defaultProps: {
            title: 'Accordion Title',
        },
    },
};
