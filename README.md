# Rapid UI - Visual React Component Generator

Rapid UI is a powerful, low-code visual editor designed to accelerate React component development. It allows developers to build responsive, interactive UIs using a drag-and-drop interface and export clean, production-ready code.

## 🚀 Key Features

### 🎨 Visual Editor
*   **Drag & Drop Interface**: Intuitive canvas based on `@dnd-kit` for easy component placement and reordering.
*   **Drag-to-Nest**: Supports complex nested layouts (e.g., Grids, Stacks, Tabs, Modals).
*   **Responsive Preview**: Switch instantly between **Desktop**, **Tablet**, and **Mobile** viewports to ensure responsiveness.
*   **Undo/Redo**: Full history support to safely experiment with designs.

### 🧩 Extensive Component Library
A rich set of pre-configured components categorized for easy access:
*   **Basic**: Box, Button, Text, Heading, Image, Divider, Spacer.
*   **Layout**: Stack (Flexbox), Grid, Card, Accordion, Tabs, Modal.
*   **Forms**: Input, Select, Checkbox, Textarea.
*   **Sections**: Pre-built Hero, Features, Pricing, and Footer sections.

### 🎛️ Advanced Inspector
Fine-tune every aspect of your components without writing CSS:
*   **Properties**: Edit content, placeholders, source URLs, and component-specific props.
*   **Layout**: Control dimensions, padding, margin, gap, and grid columns.
*   **Typography**: Adjust font size, weight, alignment, and colors.
*   **Appearance**: Configure background colors, gradients, border radius, and shadows.
*   **Events**: Bind custom JavaScript functions to event handlers like `onClick`.

### ⚡ Live Run & Preview
*   **Interactive Preview**: Click the **Run** button to test your UI in a "live" modal.
*   **Functional Testing**: Buttons and inputs work as expected, executing your custom logic in real-time.
*   **State Simulation**: Test interactive components like Tabs and Accordions instantly.

### 💻 Functions Panel
*   **Custom Logic**: Write standard JavaScript functions directly in the editor.
*   **Event Binding**: Automatically parses your code to let you select functions from a dropdown in the Inspector.
*   **Export Integration**: Your custom functions are included in the generated code output.

### 📤 Smart Code Export
*   **Clean JSX Generation**: Exports readable, well-structured React code.
*   **Framework Support**: Choose between **Tailwind CSS** (default) or **Bootstrap** class names.
*   **Copy & Paste**: Ready-to-use code that includes your imports, component structure, and logic.

## 🛠️ Technology Stack

Built with modern web technologies for performance and scalability:

*   **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/) & `clsx`
*   **State Management**: [Zustand](https://github.com/pmndrs/zustand)
*   **Drag & Drop System**: [@dnd-kit](https://dndkit.com/) (Core & Sortable)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Code Highlighting**: [PrismJS](https://prismjs.com/)

## 🏃‍♂️ Getting Started

1.  **Install dependencies**:
    ```bash
    npm install
    # or
    yarn install
    ```

2.  **Run the development server**:
    ```bash
    npm run dev
    # or
    yarn dev
    ```

3.  Open [http://localhost:3000](http://localhost:3000) with your browser.

## 📝 Usage Guide

1.  **Drag components** from the Sidebar onto the Canvas.
2.  **Select a component** to edit its styles and properties in the Inspector.
3.  Open the **Functions Panel** to write custom logic (e.g., `function handleClick() { alert("Hi!"); }`).
4.  Bind the function to a component in the **Inspector > Events** tab.
5.  Click **Run** to preview the interactivity.
6.  Click **Export** to get your React code!

---

Built with ❤️ by Rapid UI Team.

