# DevPilot – AI-Powered VS Code Coding Assistant

**DevPilot** is an AI-powered Visual Studio Code extension designed to make coding, learning, and problem-solving easier directly inside the editor.

Powered by Google's Gemini API, DevPilot provides an interactive AI chat experience where developers can ask programming questions, understand code, debug errors, generate code snippets, and explore technical concepts without leaving VS Code.

The extension combines a **TypeScript-based VS Code extension backend** with a **React-powered Webview UI**, creating a clean and responsive coding assistant experience.

---

## Features

### 1. AI-Powered Conversations
- Interact with Google's Gemini AI directly inside VS Code.
- Ask programming questions and get contextual explanations.
- Get help with debugging, problem-solving, and technical concepts.
- Maintain conversation context using chat history.
- Receive responses formatted in Markdown.

### 2. Interactive Chat Interface
- React-based chat interface integrated into VS Code.
- Separate user and AI message layouts.
- Real-time loading indicators while generating responses.
- Clear conversation functionality.
- Automatic scrolling to the latest message.
- Responsive interface with a dark theme.

### 3. Code Formatting and Syntax Highlighting
- Render AI responses using Markdown.
- Display code snippets with syntax highlighting.
- Identify programming languages in code blocks.
- Copy code snippets directly to the clipboard.
- Support formatted lists, headings, tables, and other Markdown elements.

### 4. Secure API Key Management
- Configure your Gemini API key through the VS Code Command Palette.
- Store API credentials using VS Code's built-in SecretStorage API.
- Avoid hardcoding API keys in source files.
- Remove stored credentials whenever required.

### 5. VS Code Integration
- Dedicated DevPilot activity bar container.
- Integrated chat view using the VS Code Webview API.
- React frontend communicates with the extension through message passing.
- Retains the Webview context when hidden.

---

## Architecture

DevPilot follows a modular architecture that separates the VS Code extension, AI integration, security, and frontend responsibilities.

```text
                  DevPilot Extension
                          |
             +------------+------------+
             |                         |
       VS Code Extension           React Webview
          (TypeScript)              (React)
             |                         |
       Chat Provider               Chat Interface
             |                         |
       Message Handler  <------>   VS Code API
             |
       AI Provider
             |
       Gemini Provider
             |
       Gemini API
             |
       AI Generated Response
             |
       React Chat Interface
```

### Main Components

| Component | Responsibility |
|---|---|
| Extension | Initializes and registers VS Code functionality. |
| Chat Provider | Manages the Webview and its configuration. |
| Message Handler | Processes messages received from the frontend. |
| AI Provider | Defines the AI provider interface. |
| Gemini Provider | Handles requests to the Gemini API. |
| Secret Manager | Securely manages Gemini API credentials. |
| React Webview | Provides the interactive chat interface. |

---

## Technology Stack

### Extension Backend
- TypeScript
- Node.js
- Visual Studio Code Extension API
- VS Code Webview API
- VS Code SecretStorage API
- esbuild

### Frontend
- React
- TypeScript
- Vite
- CSS
- React Markdown
- Remark GFM
- Highlight.js
- Lucide React

### AI Integration
- Google Gemini API
- `@google/genai` SDK dependency
- Gemini REST API integration

### Development Tools
- npm
- ESLint
- Oxlint
- TypeScript Compiler
- VS Code Extension Test Runner

---

## Project Structure

```text
DevPilot/
│
├── src/
│   │
│   ├── ai/
│   │   ├── ai-provider.ts
│   │   ├── gemini-provider.ts
│   │   └── system-prompt.ts
│   │
│   ├── security/
│   │   └── secret-manager.ts
│   │
│   ├── ui/
│   │   ├── chat-provider.ts
│   │   └── message-handler.ts
│   │
│   ├── test/
│   │   └── extension.test.ts
│   │
│   └── extension.ts
│
├── webview-ui/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatInput.tsx
│   │   │   ├── ChatMessages.tsx
│   │   │   ├── CodeBlock.tsx
│   │   │   └── WelcomeScreen.tsx
│   │   │
│   │   ├── hooks/
│   │   │   └── useVSCode.ts
│   │   │
│   │   ├── types/
│   │   │   └── message.ts
│   │   │
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   │
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── media/
│   ├── ui/
│   │   ├── assets/
│   │   └── index.html
│   │
│   └── devpilot.svg
│
├── esbuild.js
├── eslint.config.mjs
├── package.json
├── tsconfig.json
├── .vscodeignore
├── .gitignore
└── README.md
```

---

## Prerequisites

Before running DevPilot, make sure you have:

- [Visual Studio Code](https://code.visualstudio.com/)
- [Node.js](https://nodejs.org/) installed and available in your system PATH.
- npm (included with Node.js).
- A Google Gemini API key.

### Get a Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/apikey).
2. Sign in with your Google account.
3. Create an API key.
4. Copy the generated API key.

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/pjayaprakash072-jp/DevPilot.git

cd DevPilot
```

### 2. Install Extension Dependencies

```bash
npm install
```

### 3. Install Frontend Dependencies

```bash
cd webview-ui

npm install
```

### 4. Build the React Webview

```bash
npm run build
```

This generates the production frontend inside:

```text
media/ui/
```

The VS Code extension loads this generated React application inside its Webview.

### 5. Compile the Extension

Return to the project root:

```bash
cd ..
```

Run:

```bash
npm run compile
```

This performs:

- TypeScript type checking.
- ESLint validation.
- Extension bundling using esbuild.

The compiled extension is generated at:

```text
dist/extension.js
```

---

## Running DevPilot

1. Open the project in Visual Studio Code.
2. Press `F5` to launch the Extension Development Host.
3. Locate the **DevPilot** icon in the Activity Bar.
4. Open the DevPilot Chat view.
5. Open the Command Palette using `Ctrl + Shift + P`.
6. Execute the following command:

```text
DevPilot: Set Gemini API Key
```

7. Enter your Gemini API key.
8. Start interacting with DevPilot.

---

## Available Commands

DevPilot currently contributes the following API key management commands:

| Command | Description |
|---|---|
| `DevPilot: Set Gemini API Key` | Stores your Gemini API key securely. |
| `DevPilot: Remove Gemini API Key` | Removes the stored Gemini API key. |

---

## Development

DevPilot provides separate development workflows for its extension backend and React frontend.

### Extension Development

Run the following command from the project root:

```bash
npm run watch
```

This runs the TypeScript watcher and esbuild watcher concurrently.

Other useful commands:

```bash
npm run compile
npm run check-types
npm run lint
npm run package
```

### Frontend Development

Navigate to the frontend directory:

```bash
cd webview-ui
```

Start the Vite development server:

```bash
npm run dev
```

Build the production frontend:

```bash
npm run build
```

Run frontend linting:

```bash
npm run lint
```

**Note:** The VS Code extension loads the production frontend from `media/ui`. Rebuild the frontend after making changes before testing those changes inside the Extension Development Host.

---

## AI Integration

DevPilot currently uses Google's Gemini API to generate AI responses.

The AI integration is designed around a provider interface:

```typescript
export interface AIProvider {
    generateResponse(
        message: string,
        history: ChatHistoryItem[]
    ): Promise<string>;
}
```

This abstraction separates the AI integration from the rest of the extension.

The Gemini provider is responsible for:

- Sending user messages to Gemini.
- Maintaining conversation context.
- Applying the DevPilot system prompt.
- Processing generated responses.
- Handling API errors and request timeouts.

The configured model is:

```text
gemini-3.5-flash-lite
```

---

## Security

Security is an important part of DevPilot's architecture.

- API credentials are stored using VS Code SecretStorage.
- API keys are not stored in frontend local storage.
- The React Webview communicates with the extension through VS Code's message-passing API.
- The Webview uses a Content Security Policy.
- Local Webview resources are restricted using `localResourceRoots`.

**Important:** Never commit API keys, credentials, or other sensitive information to the repository.

---

## Testing

Run the extension test command from the project root:

```bash
npm test
```

The project uses:

- Mocha
- VS Code Extension Test Runner
- TypeScript

Additional tests can be added under:

```text
src/test/
```

---

## Current Limitations

- Requires a valid Gemini API key.
- Requires an internet connection for AI requests.
- Conversation history is maintained in memory and is not persisted across extension sessions.
- AI responses are currently generated through a request-response workflow.
- Autonomous file modifications and multi-step coding operations are not yet implemented.

---

## Future Improvements

The following features are potential areas for future development:

- [ ] Workspace-aware code understanding.
- [ ] Read and analyze files from the active workspace.
- [ ] Context-aware AI conversations.
- [ ] AI-powered debugging using compiler and terminal errors.
- [ ] Generate and modify project files.
- [ ] Apply AI-generated code changes directly to the editor.
- [ ] Agentic workflows for multi-step development tasks.
- [ ] Support multiple AI providers.
- [ ] Conversation persistence.
- [ ] Streaming AI responses.
- [ ] Customizable AI model settings.

---

## Contributing

Contributions, suggestions, and feature requests are welcome.

1. Fork the repository.
2. Create a new feature branch.

```bash
git checkout -b feat/your-feature
```

3. Make your changes.
4. Run the necessary checks.
5. Commit your changes.

```bash
git add .

git commit -m "feat: add your feature"
```

6. Push your branch.

```bash
git push origin feat/your-feature
```

7. Open a Pull Request.

---

## License

This project is currently under development.

Add a `LICENSE` file to the repository when selecting an open-source license.

---

## Author

**DevPilot**

An AI-powered coding assistant built to bring AI-assisted development directly into Visual Studio Code.

---

<p align="center">
  Built with TypeScript, React, VS Code API and Google Gemini.
</p>
