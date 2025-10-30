# Geek Room: Gamified Classroom Manager

This project is a gamified classroom management system built with React, TypeScript, and Tailwind CSS. It uses the Gemini API for AI-powered insights.

## Setup for VS Code

This project is set up to run locally using Vite.

### Prerequisites

*   [Node.js](https://nodejs.org/) (which includes npm)
*   A code editor like [Visual Studio Code](https://code.visualstudio.com/)

### Installation

1.  **Download the Code:** Download all the files and place them in a new project folder.

2.  **Create `.env.local` file:**
    In the root of your project folder, create a file named `.env.local`. Copy the contents of `.env.example` into it and replace `YOUR_GEMINI_API_KEY_HERE` with your actual Google Gemini API key.

    ```
    VITE_API_KEY=your-actual-api-key-here
    ```

3.  **Install Dependencies:**
    Open a terminal in your project folder (in VS Code, you can use `Terminal > New Terminal`) and run:
    ```bash
    npm install
    ```

4.  **Run the Development Server:**
    After the installation is complete, run the following command to start the app:
    ```bash
    npm run dev
    ```

5.  **Open in Browser:**
    The terminal will show you a local URL (usually `http://localhost:5173`). Open this URL in your web browser to see the application running.
