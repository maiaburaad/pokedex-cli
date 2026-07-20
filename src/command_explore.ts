import type { State } from "./state.js";

export async function commandExplore(state: State, ...args: string[]): Promise<void> {
  if (args.length === 0) {
    console.log("Please provide a location area name to explore.");
    return;
  }

  const locationName = args[0];
  console.log(`Exploring ${locationName}...`);

  try {
    const locationData = await state.pokeAPI.fetchLocation(locationName);
    console.log("Found Pokemon:");
    for (const encounter of locationData.pokemon_encounters) {
      console.log(` - ${encounter.pokemon.name}`);
    }
  } catch (error) {
    console.log(`Could not find location: ${locationName}`);
  }
}
