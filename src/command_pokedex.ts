import type { State } from "./state.js";

export async function commandPokedex(state: State, ...args: string[]): Promise<void> {
  // 1. استخراج كل أسماء البوكيمونات المصطادة من الحقيبة
  const caughtPokemonNames = Object.keys(state.pokedex);

  // 2. إذا كانت الحقيبة فارغة
  if (caughtPokemonNames.length === 0) {
    console.log("Your Pokedex is empty! You haven't caught any Pokemon yet.");
    return;
  }

  // 3. طباعة القائمة
  console.log("Your Pokedex:");
  for (const name of caughtPokemonNames) {
    console.log(` - ${name}`);
  }
}
