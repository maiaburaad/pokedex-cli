import type { State } from "./state.js";

export async function commandMap(state: State): Promise<void> {
  const url = state.nextLocationsURL || undefined;
  const data = await state.pokeAPI.fetchLocations(url);

  state.nextLocationsURL = data.next;
  state.prevLocationsURL = data.previous;

  for (const location of data.results) {
    console.log(location.name);
  }
}
