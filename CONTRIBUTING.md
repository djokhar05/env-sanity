# Contributing to env-sanity

Thank you for your interest in contributing to env-sanity! 🎉

## 🚀 Quick Start

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/env-sanity.git
   cd env-sanity
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Build the project**:
   ```bash
   npm run build
   ```
5. **Test your changes**:
   ```bash
   npm run dev-run -- --help
   ```

## 🛠️ Development Workflow

### Making Changes

1. **Create a new branch** for your feature/fix:

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** in the `src/` directory

3. **Test your changes**:

   ```bash
   # Build and test CLI
   npm run build
   npm run dev-run -- compare examples/.env examples/.env.example

   # Test sync functionality
   npm run dev-run -- sync --master examples/.env.example examples/.env
   ```

4. **Commit your changes**:
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

### Commit Message Format

We use conventional commits:

- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `refactor:` - Code refactoring
- `test:` - Adding tests

## 📁 Project Structure

```
src/
├── cli.ts        # CLI commands and argument parsing
├── parser.ts     # Environment file parsing and resolution
├── compare.ts    # Comparison logic and file operations
└── index.ts      # Library exports for programmatic use

examples/         # Sample environment files for testing
```

## 🧪 Testing

Before submitting a PR, please test:

1. **All CLI commands work**:

   ```bash
   env-sanity compare examples/.env examples/.env.example
   env-sanity sync --master examples/.env.example examples/.env
   env-sanity compare-master --master examples/.env.example examples/.env examples/env.local
   ```

2. **File resolution works**:

   ```bash
   env-sanity compare .env .env.example  # Should find files
   ```

3. **Error handling**:
   ```bash
   env-sanity compare nonexistent.env .env.example  # Should show clean error
   ```

## 💡 Ideas for Contributions

- **Schema validation** - Add type checking for environment variables
- **Interactive mode** - Guided sync with value prompts
- **JSON output** - Machine-readable output format
- **More file patterns** - Support for additional naming conventions
- **Tests** - Unit tests for core functions
- **Documentation** - Improve examples and use cases

## 🐛 Reporting Issues

When reporting issues, please include:

- Your operating system
- Node.js version (`node --version`)
- Command you ran
- Expected vs actual behavior
- Sample environment files (without secrets!)

## 📝 Pull Request Process

1. **Update documentation** if needed
2. **Test your changes** thoroughly
3. **Create a pull request** with:
   - Clear description of changes
   - Link to any related issues
   - Screenshots/examples if applicable

## 📞 Questions?

Feel free to open an issue for questions or reach out to [@djokhar05](https://github.com/djokhar05).

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.
