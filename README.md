# Auto Get 2FA Codes

A command-line tool to generate Time-based One-Time Password (TOTP) 2FA codes from a secret key. Features real-time countdown, automatic clipboard copying, and a beautiful terminal interface.

## Features

- 🔐 Generate 6-digit TOTP codes from secret keys
- ⏱️ Real-time countdown timer with visual progress bar
- 📋 Automatic clipboard copying on each code refresh
- 🎨 Color-coded display (green → yellow → red as time expires)
- 🔄 Auto-refreshes when the 30-second period expires
- 📝 Supports command-line arguments or interactive input
- ✨ Handles secret keys with spaces automatically
- ✅ Validates secret key format before generating codes

## Requirements

- Node.js (v14 or higher recommended)
- npm or yarn

## Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

## Usage

### Method 1: Command-line argument

Pass your secret key as an argument:

```bash
node index.js YOUR_SECRET_KEY
```

The tool will automatically handle spaces in the secret key, so you can also use:

```bash
node index.js "YOUR SECRET KEY WITH SPACES"
```

### Method 2: Interactive prompt

Run without arguments to be prompted for the secret key:

```bash
node index.js
```

Then enter your secret key when prompted.

### Using npm script

You can also use the npm script:

```bash
npm start YOUR_SECRET_KEY
```

## How It Works

1. **Input**: The tool accepts a TOTP secret key (base32 encoded)
2. **Normalization**: Automatically removes spaces and converts to uppercase
3. **Validation**: Checks that the secret key is valid base32 format (minimum 16 characters)
4. **Generation**: Generates a 6-digit TOTP code using the standard TOTP algorithm (SHA1, 30-second period)
5. **Display**: Shows the code in large, bold text with a countdown timer
6. **Auto-refresh**: Updates every second and regenerates the code when the 30-second period expires
7. **Clipboard**: Automatically copies the current code to your clipboard

## Display

The tool displays:
- The 6-digit TOTP code in large, bold, spaced format
- A visual progress bar showing time remaining
- Color-coded countdown (green → yellow → red as time expires)
- Seconds remaining in the current 30-second window

## Exit

Press `Ctrl+C` to exit the tool gracefully.

## Secret Key Format

- Must be base32 encoded (characters: A-Z, 2-7, and optional padding with `=`)
- Minimum 16 characters
- Spaces are automatically removed
- Case-insensitive (automatically converted to uppercase)

## Tech Stack

- **Runtime**: Node.js
- **Libraries**:
  - `otpauth` - TOTP code generation
  - `chalk` - Colored terminal output
  - `clipboardy` - Clipboard operations

## Error Handling

The tool includes comprehensive error handling for:
- Empty secret keys
- Invalid secret key formats
- TOTP generation failures

## License

ISC

