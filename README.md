<div align="center">

# Pokedex CLI

### An interactive command-line Pokedex built with TypeScript and the PokeAPI

Explore locations, discover Pokémon, catch them, inspect their stats, and build your own in-memory Pokédex directly from the terminal.

</div>

---

## Overview

Pokedex CLI is an interactive terminal application built with **TypeScript**.

The application communicates with the public **PokeAPI** to retrieve Pokémon and location data, while providing a simple REPL-based command interface.

The project demonstrates:

- command-line application design;
- asynchronous API requests;
- state management;
- pagination;
- caching;
- input parsing;
- error handling;
- TypeScript typing;
- and automated testing.

The application starts a persistent REPL session where the user can enter commands such as:

```text
help
map
mapb
explore <location>
catch <pokemon>
inspect <pokemon>
pokedex
exit
```

---

# Features

## Interactive REPL

The application runs as a persistent command-line interface with the prompt:

```text
Pokedex >
```

Input is normalized before execution:

- leading and trailing spaces are removed;
- commands are converted to lowercase;
- multiple spaces are handled correctly;
- command arguments are separated automatically.

Unknown commands are handled without terminating the application.

---

## Explore Pokémon Locations

The `map` command retrieves a page of Pokémon location areas from the PokeAPI.

```text
Pokedex > map
```

The application stores the API-provided pagination URLs so the user can navigate through location pages.

Use:

```text
map
```

to move forward, and:

```text
mapb
```

to move backward.

If the user attempts to move backward while already on the first page, the application displays an appropriate message.

---

## Explore a Location

The `explore` command retrieves the Pokémon encounters available in a specific location area.

Example:

```text
Pokedex > explore canalave-city-area
```

Example output:

```text
Exploring canalave-city-area...
Found Pokemon:
 - tentacool
 - tentacruel
 - staryu
 ...
```

The command communicates with:

```text
GET /api/v2/location-area/<location-name>
```

through the PokeAPI client.

---

## Catch Pokémon

Pokémon can be caught using:

```text
Pokedex > catch pikachu
```

The application first retrieves the Pokémon's data from the API.

A catch attempt is then calculated using the Pokémon's `base_experience`.

Example output:

```text
Throwing a Pokeball at pikachu...
pikachu was caught!
```

or:

```text
pikachu escaped!
```

Successfully caught Pokémon are stored in the application's in-memory Pokédex.

This means Pokémon with different base experience values may have different effective catch difficulty.

---

## Inspect a Pokémon

The `inspect` command displays detailed information about a Pokémon that has already been caught.

```text
Pokedex > inspect pikachu
```

Example:

```text
Name: pikachu
Height: 4
Weight: 60

Stats:
  -hp: 35
  -attack: 55
  -defense: 40
  ...

Types:
  - electric
```

The information includes:

- name;
- height;
- weight;
- base stats;
- Pokémon types.

If the Pokémon has not been caught yet:

```text
you have not caught that pokemon
```

---

## View the Pokédex

The `pokedex` command lists all successfully caught Pokémon.

```text
Pokedex > pokedex
```

Example:

```text
Your Pokedex:
 - pikachu
 - bulbasaur
 - charmander
```

If no Pokémon have been caught:

```text
Your Pokedex is empty! You haven't caught any Pokemon yet.
```

---

## API Response Caching

The application includes an in-memory cache for PokeAPI responses.

Before performing a network request, the PokeAPI client checks whether the requested URL is already cached.

Conceptually:

```text
Command
   ↓
PokeAPI Client
   ↓
Cache lookup
   ↓
┌───────────────┐
│ Cache hit?    │
└───────────────┘
   ↓         ↓
  Yes        No
   ↓         ↓
Return       Fetch from PokeAPI
cached       ↓
value        Store response in cache
             ↓
             Return data
```

The default cache interval is:

```text
5000 ms
```

Expired entries are periodically removed by a background reap loop.

Caching reduces unnecessary repeated requests when the same location or Pokémon is requested multiple times within the cache lifetime.

---

# Available Commands

| Command | Description |
|---|---|
| `help` | Display all available commands |
| `map` | Show the next page of location areas |
| `mapb` | Show the previous page of location areas |
| `explore <location>` | Show Pokémon encounters in a location |
| `catch <pokemon>` | Attempt to catch a Pokémon |
| `inspect <pokemon>` | Display information about a caught Pokémon |
| `pokedex` | List all caught Pokémon |
| `exit` | Close the application |

---

# Architecture

The application is organized around a shared application state.

```mermaid
flowchart TD
    Main["main.ts"] --> State["Initialize State"]
    State --> REPL["Interactive REPL"]

    REPL --> Commands["Command Registry"]

    Commands --> Help["help"]
    Commands --> Map["map / mapb"]
    Commands --> Explore["explore"]
    Commands --> Catch["catch"]
    Commands --> Inspect["inspect"]
    Commands --> Pokedex["pokedex"]
    Commands --> Exit["exit"]

    Map --> API["PokeAPI Client"]
    Explore --> API
    Catch --> API

    API --> Cache["In-memory Cache"]
    Cache --> External["PokeAPI"]

    Catch --> LocalDex["In-memory Pokedex"]
    Inspect --> LocalDex
    Pokedex --> LocalDex
```

The architecture separates:

- CLI input handling;
- command implementations;
- shared application state;
- remote API access;
- caching;
- and Pokémon storage.

---

# Application State

The central `State` object stores everything needed during the CLI session:

```text
Readline interface
Command registry
PokeAPI client
Next locations URL
Previous locations URL
Caught Pokémon
```

Each command receives this shared state.

This makes it possible for commands to preserve information across multiple user inputs, such as:

- pagination position;
- cached API access;
- caught Pokémon.

The Pokédex itself is stored as:

```ts
Record<string, Pokemon>
```

using the Pokémon name as the key.

---

# PokeAPI Integration

All external API communication is encapsulated in the `PokeAPI` class.

The base API URL is:

```text
https://pokeapi.co/api/v2
```

The client provides three main operations:

```text
fetchLocations()
fetchLocation()
fetchPokemon()
```

These methods are used by the CLI commands instead of having individual commands perform their own raw HTTP requests.

This keeps API access centralized and reusable.

---

# Command Flow

A typical command goes through the following path:

```text
User enters command
        ↓
REPL reads input
        ↓
Input is cleaned and split
        ↓
Command registry lookup
        ↓
Command callback
        ↓
PokeAPI / application state
        ↓
Terminal output
```

For example:

```text
catch pikachu
```

becomes:

```text
REPL
  ↓
commandCatch()
  ↓
PokeAPI.fetchPokemon("pikachu")
  ↓
Cache or network request
  ↓
Catch calculation
  ↓
Store Pokémon in state.pokedex
```

---

# Project Structure

```text
pokedex-cli/
├── src/
│   ├── command_catch.ts
│   ├── command_exit.ts
│   ├── command_explore.ts
│   ├── command_help.ts
│   ├── command_inspect.ts
│   ├── command_map.ts
│   ├── command_mapb.ts
│   ├── command_pokedex.ts
│   ├── main.ts
│   ├── pokeapi.ts
│   ├── pokecache.ts
│   ├── pokecache.test.ts
│   ├── repl.ts
│   ├── repl.test.ts
│   └── state.ts
├── .gitignore
├── .nvmrc
├── package.json
├── package-lock.json
└── tsconfig.json
```

### Main Responsibilities

| File | Responsibility |
|---|---|
| `main.ts` | Application entry point |
| `state.ts` | Initializes CLI state and registers commands |
| `repl.ts` | Reads, cleans, and executes terminal input |
| `pokeapi.ts` | Handles communication with the PokeAPI |
| `pokecache.ts` | In-memory cache and expiration cleanup |
| `command_map.ts` | Forward location pagination |
| `command_mapb.ts` | Backward location pagination |
| `command_explore.ts` | Explore Pokémon encounters |
| `command_catch.ts` | Fetch and attempt to catch Pokémon |
| `command_inspect.ts` | Show details for caught Pokémon |
| `command_pokedex.ts` | List caught Pokémon |
| `command_help.ts` | Display available commands |
| `command_exit.ts` | Terminate the CLI |

---

# Installation

## Requirements

- Node.js
- npm
- Internet connection for PokeAPI requests

Clone the repository:

```bash
git clone https://github.com/maiaburaad/pokedex-cli.git
cd pokedex-cli
```

Install dependencies:

```bash
npm install
```

---

# Running the Application

Compile and start in one command:

```bash
npm run dev
```

Or build separately:

```bash
npm run build
```

Then run:

```bash
npm start
```

The application will display:

```text
Pokedex >
```

and wait for commands.

---

# Example Session

```text
Pokedex > help

Welcome to the Pokedex!
Usage:

help: Displays a help message
exit: Exit the Pokedex
map: Get the next page of locations
mapb: Get the previous page of locations
explore: Explore a location area to find Pokemon
catch: Catch a Pokemon and add it to your Pokedex
inspect: Inspect a caught Pokemon's details
pokedex: List all caught Pokemon
```

Browse locations:

```text
Pokedex > map
```

Explore one:

```text
Pokedex > explore canalave-city-area
```

Catch a Pokémon:

```text
Pokedex > catch pikachu
Throwing a Pokeball at pikachu...
pikachu was caught!
```

Inspect it:

```text
Pokedex > inspect pikachu
```

View your collection:

```text
Pokedex > pokedex
Your Pokedex:
 - pikachu
```

Exit:

```text
Pokedex > exit
Closing the Pokedex... Goodbye!
```

---

# Testing

The project uses **Vitest**.

Run the test suite with:

```bash
npm test
```

The current tests cover important internal behaviors.

## REPL Input Parsing

Tests verify that input:

- is trimmed;
- is converted to lowercase;
- handles multiple spaces;
- returns an empty command list for whitespace-only input.

For example:

```text
"Charmander Bulbasaur PIKACHU"
```

is normalized to:

```text
["charmander", "bulbasaur", "pikachu"]
```

## Cache Expiration

Cache tests verify that:

1. a value can be stored;
2. the value can be retrieved before expiration;
3. the background reap process removes the value after its configured interval.

---

# Technologies

- **TypeScript**
- **Node.js**
- **PokeAPI**
- **Node Readline**
- **Vitest**

---

# Design Decisions

## Command Registry

Commands are stored in a central command registry rather than using a large `switch` statement.

Each command contains:

```ts
name
description
callback
```

This keeps command dispatch simple and makes adding another command straightforward.

## Shared State

The REPL passes the same `State` object to each command.

This allows navigation state and caught Pokémon to persist throughout the CLI session.

## Dedicated API Client

Remote API logic is contained inside `PokeAPI`.

Commands therefore focus on application behavior rather than constructing URLs and repeating networking logic.

## Caching

Repeated API responses are stored temporarily in memory.

This reduces unnecessary external network requests while keeping the implementation lightweight.

## In-Memory Pokédex

Caught Pokémon are intentionally maintained in memory during the active CLI session.

No persistent database or file storage is used.

---

# Known Limitations

- Caught Pokémon are stored only in memory and are lost when the CLI exits.
- The application requires an internet connection when requested data is not available in the cache.
- The cache is process-local and temporary.
- Catch results use randomness, so the same Pokémon may escape or be caught on different attempts.
- The CLI depends on the availability and response structure of the external PokeAPI.
- The application currently focuses on a single interactive local terminal session.

---

# Possible Future Improvements

Possible extensions include:

- persistent Pokédex storage;
- configurable cache duration;
- richer Pokémon search;
- improved terminal formatting;
- additional Pokémon information;
- command history;
- autocomplete;
- more automated tests;
- configurable catch mechanics.

---

<div align="center">

## Explore. Catch. Inspect. Build your Pokédex.

**TypeScript · Node.js · PokeAPI · Vitest**

</div>
