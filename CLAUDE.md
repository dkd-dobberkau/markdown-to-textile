# CLAUDE.md - Guidelines for Markdown to Textile Converter

## Build Commands
- `npm install` - Install local web-ext (do not rely on a global install)
- `npm test` - Run converter unit tests
- `npm run lint` - Validate extension
- `npm run package` - Package extension into `web-ext-artifacts/`
- `npm start` - Run extension in Firefox for testing
- `npm run sign` - Submit new version to the public AMO listing (channel listed, reads API keys from `.env`, see `.env.example`)
- `npm run build:patch|minor|major` - Bump version in manifest.json + package.json, lint, package

## Code Style Guidelines
- **JavaScript Version**: ES6+ vanilla JavaScript with browser compatibility
- **Formatting**: 2-space indentation, semicolons required
- **Documentation**: JSDoc comments for functions and classes
- **Error Handling**: Gracefully handle conversion errors, preserve original text
- **Naming Conventions**: 
  - Classes: PascalCase (`MarkdownToTextile`)
  - Methods/Functions: camelCase (`convert()`)
  - Variables: camelCase
- **Patterns**: Maintain modular structure with separation of concerns
- **Exports**: Support both browser and Node.js environments
- **Testing**: Manual testing through Firefox extension debugging