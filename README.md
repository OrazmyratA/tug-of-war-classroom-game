# TagOfWar

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.1.2.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.




# Create folder structure for GIFs and sounds
mkdir -p src/assets/gifs
mkdir -p src/assets/sounds

# Place your 3 GIFs here:
# 1. src/assets/gifs/playing.gif (kids playing)
# 2. src/assets/gifs/left-win.gif (left team wins)
# 3. src/assets/gifs/right-win.gif (right team wins)

# Place victory sound:
# src/assets/sounds/victory.mp3 (or .wav)



src/
├── app/
│   ├── components/
│   │   ├── game-board/
│   │   ├── settings-modal/
│   │   ├── gif-player/
│   │   ├── score-board/
│   │   ├── timer-display/
│   │   ├── control-buttons/
│   │   └── click-zone/
│   ├── directives/
│   │   └── click-zone-handler/
│   ├── models/
│   │   ├── game-settings.ts
│   │   ├── team.ts
│   │   └── game-state.ts
│   ├── services/
│   │   └── game-state.service.ts
│   ├── app.module.ts
│   └── app.component.ts
├── assets/
│   ├── gifs/
│   │   ├── playing.gif
│   │   ├── left-win.gif
│   │   └── right-win.gif
│   └── sounds/
│       └── victory.mp3
└── styles.scss
