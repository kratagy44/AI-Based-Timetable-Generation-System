# 🗓️ AI-Based Timetable Generation System

> **A premium, intelligent scheduling solution for modern academic institutions.**

Built with a high-performance **Constraint Satisfaction Algorithm**, this system automates the complex task of creating conflict-free academic timetables while adhering to modern educational standards like **NEP 2020**.

---

## ✨ Key Features

### 🧠 Intelligent AI Engine
*   **Backtracking CSP Algorithm**: Automatically resolves complex scheduling conflicts between faculty, rooms, and students.
*   **NEP 2020 Ready**: Seamlessly handles multidisciplinary elective choices and batch-wise student distribution.
*   **Workload Balancing**: Ensures a fair distribution of classes for both students and faculty to prevent burnout.
*   **Priority Scheduling**: Automatically places core subjects in optimal morning slots.

### 🎨 Premium Glassmorphism UI
*   **Interactive Weekly Calendar**: A sleek, reactive grid with color-coded event types (Core, Elective, Lab).
*   **Real-time Analytics**: Live statistics on room utilization, faculty load, and efficiency metrics.
*   **Responsive Design**: Fully optimized for desktops and tablets with smooth animations and dark-mode aesthetics.

### 📤 Advanced Export & Printing
*   **aSc Style Table View**: A structured grid export matching the standard industrial timetable format.
*   **JSON Data Export**: Clean, structured data for integration with other school management systems.
*   **One-Click Printing**: Dedicated print styles for physical distribution.

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph "Data Management"
        A[Subjects & Credits]
        B[Faculty Availability]
        C[Classroom Capacity]
    end

    subgraph "AI Scheduling Core"
        D[Constraint Validator]
        E[Backtracking Engine]
        F[Conflict Resolver]
    end

    subgraph "Frontend UI (Vite + JS)"
        G[Dashboard Analytics]
        H[Glassmorphism Calendar]
        I[Export Utility]
    end

    A & B & C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    G --> I
```

---

## 🛠️ Tech Stack
*   **Core**: Vanilla JavaScript (ES6+)
*   **Build Tool**: Vite.js
*   **Styling**: Modern CSS3 (Custom Design System, Glassmorphism tokens)
*   **Visualization**: Mermaid.js for architecture diagrams
*   **Icons**: Google Material Symbols

---

## 🚀 Getting Started

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Run Locally
Start the development server:
```bash
npm run dev
```

### 3. Usage
1.  Navigate to the **Configure** tab to review sample data for **VI-B Computer Engineering**.
2.  Click **Generate Timetable** on the Dashboard.
3.  Review results in the **Calendar** and export your final document from the **Export** tab.

---

## 📋 Constraints Implemented
*   ✅ No Faculty Clashes (100% Guaranteed)
*   ✅ No Classroom Overlaps
*   ✅ NEP 2020 Elective Compliance
*   ✅ Credit Hour Strict Adherence
*   ✅ Mandated Lunch Breaks (11:00 AM)
*   ✅ Lab Session Room Optimization

---
*Created with ❤️ by the AI Timetable Team*
