#!/usr/bin/env node

import { TOTP } from 'otpauth';
import chalk from 'chalk';
import clipboard from 'clipboardy';
import readline from 'readline';

// Clear screen
const clearScreen = () => {
  process.stdout.write('\x1B[2J\x1B[0f');
};

// Get secret key from command line or prompt interactively
const getSecretKey = async () => {
  const args = process.argv.slice(2);
  
  if (args.length > 0) {
    // Join all arguments in case secret has spaces
    return args.join(' ').trim();
  }
  
  // Interactive prompt
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  return new Promise((resolve) => {
    rl.question('Enter your TOTP secret key: ', (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
};

// Normalize secret key (remove spaces, convert to uppercase)
const normalizeSecret = (secret) => {
  return secret.replace(/\s+/g, '').toUpperCase();
};

// Validate secret key format (base32 characters)
const isValidSecret = (secret) => {
  const base32Regex = /^[A-Z2-7]+=*$/;
  return base32Regex.test(secret) && secret.length >= 16;
};

// Get current TOTP code
const getTOTPCode = (secret) => {
  try {
    const totp = new TOTP({
      secret: secret,
      algorithm: 'SHA1',
      digits: 6,
      period: 30
    });
    
    return totp.generate();
  } catch (error) {
    throw new Error(`Failed to generate TOTP code: ${error.message}`);
  }
};

// Get time remaining in current period (0-30 seconds)
const getTimeRemaining = () => {
  const now = Math.floor(Date.now() / 1000);
  return 30 - (now % 30);
};

// Create progress bar for countdown
const createProgressBar = (secondsRemaining) => {
  const total = 30;
  const filled = total - secondsRemaining;
  const barLength = 30;
  const filledLength = Math.round((filled / total) * barLength);
  const emptyLength = barLength - filledLength;
  
  const filledBar = '█'.repeat(filledLength);
  const emptyBar = '░'.repeat(emptyLength);
  
  return `${filledBar}${emptyBar}`;
};

// Display the TOTP code with countdown
const displayCode = (code, secondsRemaining) => {
  clearScreen();
  
  // Large, bold code display
  console.log(chalk.bold.cyan('\n' + '='.repeat(50)));
  console.log(chalk.bold.cyan('  TOTP 2FA CODE'));
  console.log(chalk.bold.cyan('='.repeat(50)));
  console.log('\n');
  console.log(chalk.bold.greenBright(`     ${code.split('').join('   ')}`));
  console.log('\n');
  
  // Progress bar
  const progressBar = createProgressBar(secondsRemaining);
  const colorBar = secondsRemaining > 10 
    ? chalk.green(progressBar)
    : secondsRemaining > 5
    ? chalk.yellow(progressBar)
    : chalk.red(progressBar);
  
  console.log(chalk.gray('  Time remaining:'));
  console.log(`  ${colorBar} ${chalk.bold.white(`${secondsRemaining}s`)}`);
  console.log('\n');
  console.log(chalk.gray('  (Code copied to clipboard)'));
  console.log(chalk.bold.cyan('='.repeat(50) + '\n'));
};

// Main function
const main = async () => {
  try {
    // Get and normalize secret key
    let secretKey = await getSecretKey();
    
    if (!secretKey) {
      console.error(chalk.red('Error: Secret key cannot be empty.'));
      process.exit(1);
    }
    
    secretKey = normalizeSecret(secretKey);
    
    // Validate secret key
    if (!isValidSecret(secretKey)) {
      console.error(chalk.red('Error: Invalid secret key format. Secret must be base32 encoded and at least 16 characters.'));
      process.exit(1);
    }
    
    // Initial display
    clearScreen();
    
    // Function to update and display code
    const updateCode = () => {
      try {
        const code = getTOTPCode(secretKey);
        const timeRemaining = getTimeRemaining();
        
        // Copy to clipboard
        clipboard.writeSync(code);
        
        // Display code and countdown
        displayCode(code, timeRemaining);
      } catch (error) {
        console.error(chalk.red(`Error: ${error.message}`));
        process.exit(1);
      }
    };
    
    // Initial code generation
    updateCode();
    
    // Update every second
    const interval = setInterval(() => {
      const timeRemaining = getTimeRemaining();
      
      // If we've crossed into a new period, regenerate code
      if (timeRemaining === 30) {
        updateCode();
      } else {
        // Just update the countdown display
        const code = getTOTPCode(secretKey);
        displayCode(code, timeRemaining);
      }
    }, 1000);
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      clearInterval(interval);
      clearScreen();
      console.log(chalk.yellow('\nExiting...\n'));
      process.exit(0);
    });
    
  } catch (error) {
    console.error(chalk.red(`Error: ${error.message}`));
    process.exit(1);
  }
};

// Run the application
main();

