import { create } from 'zustand';
import { ComponentType, COMPONENT_REGISTRY } from '@/lib/component-registry';
import { v4 as uuidv4 } from 'uuid';

export interface EditorComponent {
    id: string;
    type: ComponentType;
    props: Record<string, any>;
    children: EditorComponent[];
    parentId?: string;
}

export interface EditorState {
    components: EditorComponent[];
    selectedId: string | null;
    canvasSettings: {
        width: string; // '100%', '768px', '375px'
        mode: 'desktop' | 'tablet' | 'mobile';
        framework: 'tailwind' | 'bootstrap';
    };

    // History
    past: EditorComponent[][];
    future: EditorComponent[][];

    addComponent: (type: ComponentType, parentId?: string) => void;
    updateComponent: (id: string, props: Record<string, any>, saveHistory?: boolean) => void;
    removeComponent: (id: string) => void;
    selectComponent: (id: string | null) => void;
    addToHistory: () => void;
    functions: string; // User defined JS functions
    setFunctions: (code: string) => void;

    setCanvasMode: (mode: 'desktop' | 'tablet' | 'mobile') => void;
    setFramework: (framework: 'tailwind' | 'bootstrap') => void;

    undo: () => void;
    redo: () => void;
}

export const useEditorStore = create<EditorState>((set) => ({
    components: [],
    selectedId: null,
    canvasSettings: {
        width: '100%',
        mode: 'desktop',
        framework: 'tailwind',
    },
    functions: `// Write your component functions here
// They will be exported with your component

function handleClick() {
  alert("Button clicked!");
}`,
    past: [],
    future: [],

    setFunctions: (code) => set({ functions: code }),

    addComponent: (type, parentId) => {
        const newComponent: EditorComponent = {
            id: uuidv4(),
            type,
            props: { ...COMPONENT_REGISTRY[type].defaultProps },
            children: [],
            parentId,
        };

        if (type === 'Tabs') {
            newComponent.children = [
                { id: uuidv4(), type: 'TabPanel', props: { ...COMPONENT_REGISTRY['TabPanel'].defaultProps, title: 'Tab 1' }, children: [], parentId: newComponent.id },
                { id: uuidv4(), type: 'TabPanel', props: { ...COMPONENT_REGISTRY['TabPanel'].defaultProps, title: 'Tab 2' }, children: [], parentId: newComponent.id },
                { id: uuidv4(), type: 'TabPanel', props: { ...COMPONENT_REGISTRY['TabPanel'].defaultProps, title: 'Tab 3' }, children: [], parentId: newComponent.id },
            ];
        }

        set((state) => {
            const newPast = [...state.past, state.components];

            // If no parentId, check if there's a selected component that can accept children
            // This enables "Drop on selected" behavior if we implement it, but for now stick to explicit parentId or root
            if (!parentId) {
                return {
                    components: [...state.components, newComponent],
                    past: newPast,
                    future: []
                };
            }

            const addRecursive = (components: EditorComponent[]): EditorComponent[] => {
                return components.map((comp) => {
                    if (comp.id === parentId) {
                        return { ...comp, children: [...comp.children, newComponent] };
                    }
                    if (comp.children.length > 0) {
                        return { ...comp, children: addRecursive(comp.children) };
                    }
                    return comp;
                });
            };

            return {
                components: addRecursive(state.components),
                past: newPast,
                future: []
            };
        });
    },

    addToHistory: () => {
        set((state) => ({
            past: [...state.past, state.components],
            future: []
        }));
    },

    updateComponent: (id, props, saveHistory = true) => {
        set((state) => {
            const newPast = saveHistory ? [...state.past, state.components] : state.past;

            const updateRecursive = (components: EditorComponent[]): EditorComponent[] => {
                return components.map((comp) => {
                    if (comp.id === id) {
                        return { ...comp, props: { ...comp.props, ...props } };
                    }
                    if (comp.children.length > 0) {
                        return { ...comp, children: updateRecursive(comp.children) };
                    }
                    return comp;
                });
            };
            return {
                components: updateRecursive(state.components),
                past: newPast,
                future: saveHistory ? [] : state.future
            };
        });
    },

    removeComponent: (id) => {
        set((state) => {
            const newPast = [...state.past, state.components];

            const removeRecursive = (components: EditorComponent[]): EditorComponent[] => {
                return components
                    .filter((comp) => comp.id !== id)
                    .map((comp) => ({
                        ...comp,
                        children: removeRecursive(comp.children),
                    }));
            };
            return {
                components: removeRecursive(state.components),
                selectedId: state.selectedId === id ? null : state.selectedId,
                past: newPast,
                future: []
            };
        });
    },

    selectComponent: (id) => set({ selectedId: id }),

    setCanvasMode: (mode) => {
        let width = '100%';
        if (mode === 'tablet') width = '768px';
        if (mode === 'mobile') width = '375px';
        set((state) => ({ canvasSettings: { ...state.canvasSettings, mode, width } }));
    },

    setFramework: (framework) => set((state) => ({ canvasSettings: { ...state.canvasSettings, framework } })),

    undo: () => {
        set((state) => {
            if (state.past.length === 0) return state;

            const previous = state.past[state.past.length - 1];
            const newPast = state.past.slice(0, -1);

            return {
                past: newPast,
                components: previous,
                future: [state.components, ...state.future],
            };
        });
    },

    redo: () => {
        set((state) => {
            if (state.future.length === 0) return state;

            const next = state.future[0];
            const newFuture = state.future.slice(1);

            return {
                past: [...state.past, state.components],
                components: next,
                future: newFuture,
            };
        });
    },
}));
