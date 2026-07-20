import type { State } from "./state.js";

export async function commandInspect(state: State, ...args: string[]): Promise<void> {
  if (args.length === 0) {
    console.log("Please provide a pokemon name to inspect.");
    return;
  }

  const pokemonName = args[0].toLowerCase();

  // 1. الفحص في حقيبة الـ Pokedex: هل هو موجود لدينا؟
  const pokemon = state.pokedex[pokemonName];

  if (!pokemon) {
    console.log("you have not caught that pokemon");
    return;
  }

  // 2. إذا كان موجوداً، نطبع تفاصيله بالشكل المطلوب
  console.log(`Name: ${pokemon.name}`);
  console.log(`Height: ${pokemon.height}`);
  console.log(`Weight: ${pokemon.weight}`);
  
  console.log("Stats:");
  for (const stat of pokemon.stats) {
    console.log(`  -${stat.stat.name}: ${stat.base_stat}`);
  }

  console.log("Types:");
  for (const typeInfo of pokemon.types) {
    console.log(`  - ${typeInfo.type.name}`);
  }
}
