import { EditorComponent } from "@/store/useEditorStore";

export const getFrameworkClasses = (component: EditorComponent, framework: 'tailwind' | 'bootstrap'): string => {
    const { type, props } = component;

    if (framework === 'tailwind') {
        // Tailwind classes are mostly handled by the existing logic or inline styles
        // But we can add specific tailwind utility classes here if needed
        return '';
    }

    // Bootstrap Class Mapping
    const classes: string[] = [];

    switch (type) {
        case 'Button':
            classes.push('btn');
            if (props.variant === 'primary') classes.push('btn-primary');
            else if (props.variant === 'secondary') classes.push('btn-secondary');
            else classes.push('btn-outline-secondary');
            break;

        case 'Card':
            classes.push('card');
            if (props.padding) classes.push('p-3');
            break;

        case 'Input':
            classes.push('form-control');
            break;

        case 'Grid':
            classes.push('row');
            break;

        case 'Select':
            classes.push('form-select');
            break;

        case 'Checkbox':
            classes.push('form-check');
            break;

        case 'Textarea':
            classes.push('form-control');
            break;

        case 'Image':
            classes.push('img-fluid');
            if (props.radius === 'rounded') classes.push('rounded');
            if (props.radius === 'rounded-lg') classes.push('rounded-3');
            if (props.radius === 'rounded-full') classes.push('rounded-circle');
            break;

        case 'Box':
        case 'Stack':
            classes.push('d-flex');
            if (props.direction === 'column') classes.push('flex-column');
            if (props.gap) classes.push(`gap-${props.gap.replace('gap-', '')}`); // rough conversion
            if (props.align === 'center') classes.push('align-items-center');
            if (props.justify === 'center') classes.push('justify-content-center');
            break;
    }

    if (props.shadow) classes.push('shadow');
    if (props.className) classes.push(props.className);

    return classes.join(' ');
};
