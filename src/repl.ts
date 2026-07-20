import type { State } from "./state.js";

export function cleanInput(input: string): string[] {
  const cleanText = input.trim().toLowerCase();
  if (cleanText === "") {
    return [];
  }
  return cleanText.split(/\s+/);
}

export function startREPL(state: State) {
  state.rl.prompt();

  state.rl.on("line", async (line: string) => {
    const words = cleanInput(line);

    if (words.length === 0) {
      state.rl.prompt();
      return;
    }

    const commandName = words[0];
    const args = words.slice(1);

    if (commandName in state.commands) {
      try {
        await state.commands[commandName].callback(state, ...args);
      } catch (error) {
        console.error("An error occurred:", error);
      }
    } else {
      console.log("Unknown command");
    }

    state.rl.prompt();
  });
}
