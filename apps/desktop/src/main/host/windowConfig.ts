import { join } from "node:path";

export interface WindowConfigInput {
  isPackaged: boolean;
  mainDirectory: string;
  rendererUrl?: string;
}

export interface WindowConfig {
  preloadPath: string;
  rendererTarget:
    | {
        kind: "url";
        value: string;
      }
    | {
        kind: "file";
        value: string;
      };
}

export function createWindowConfig(input: WindowConfigInput): WindowConfig {
  const preloadPath = join(input.mainDirectory, "../preload/electron.mjs");

  if (!input.isPackaged && input.rendererUrl) {
    return {
      preloadPath,
      rendererTarget: {
        kind: "url",
        value: input.rendererUrl,
      },
    };
  }

  return {
    preloadPath,
    rendererTarget: {
      kind: "file",
      value: join(input.mainDirectory, "../renderer/index.html"),
    },
  };
}
