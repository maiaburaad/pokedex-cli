import type { State } from "./state.js";

export async function commandCatch(state: State, ...args: string[]): Promise<void> {
  if (args.length === 0) {
    console.log("Please provide a pokemon name to catch.");
    return;
  }

  const pokemonName = args[0].toLowerCase();
  console.log(`Throwing a Pokeball at ${pokemonName}...`);

  try {
    const pokemon = await state.pokeAPI.fetchPokemon(pokemonName);

    // حساب الاحتمالية بناءً على الخبرة الأساسية (base_experience)
    const threshold = 40;
    const roll = Math.floor(Math.random() * pokemon.base_experience);

    if (roll < threshold) {
      console.log(`${pokemonName} was caught!`);
      state.pokedex[pokemonName] = pokemon;
    } else {
      console.log(`${pokemonName} escaped!`);
    }
  } catch (error) {
    console.log(`Could not find pokemon: ${pokemonName}`);
  }
}
