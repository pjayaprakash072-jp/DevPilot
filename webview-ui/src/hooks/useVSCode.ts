// VS Code communication hook.
declare global {
  interface Window {
    acquireVsCodeApi: () => {
      postMessage: (message: unknown) => void;
      getState: () => unknown;
      setState: (state: unknown) => void;
    };
  }
}

const vscode = window.acquireVsCodeApi(); // this is the bridge between React application and VS Code.

export function useVSCode() {

  const postMessage = (message: unknown) => {
    vscode.postMessage(message);
  };

  return { postMessage };
}
/*
React sends message:
vscode.postMessage(
  {
    type:"sendMessage",
    text:"Hello DevPilot"
  }
)
  */