# Cursor-like AI Client

A web-based AI client application that supports multiple AI models including Claude, OpenAI, DeepSeek, and Gemini. Features both cloud API integration and local model support via Ollama.

## Features

- 🤖 Support for multiple AI models (Claude 3.5 Sonnet, GPT-4, DeepSeek, Gemini, etc.)
- 💻 Local model support with Ollama integration
- 💬 Chat history management with local storage
- 🔧 Easy API key configuration
- 🎨 Clean, modern UI inspired by Cursor IDE
- 📱 Responsive design for all devices

## Deployment to Vercel

### Prerequisites

1. A [Vercel](https://vercel.com) account
2. This repository cloned locally

### Deployment Steps

#### Method 1: Deploy via Vercel Dashboard

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Import your Git repository or upload the project files
4. Vercel will automatically detect it's a static site
5. Click "Deploy"

#### Method 2: Deploy via Vercel CLI

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Navigate to your project directory:
   ```bash
   cd cursor-like-app
   ```

3. Deploy to Vercel:
   ```bash
   vercel
   ```

4. Follow the prompts to configure your deployment

#### Method 3: Deploy via Git Integration

1. Push your code to GitHub/GitLab/Bitbucket
2. Connect your Git provider to Vercel
3. Import the repository in Vercel dashboard
4. Configure build settings (if needed)
5. Deploy automatically on push

### Configuration Files

This project includes:

- `vercel.json` - Vercel deployment configuration
- `package.json` - Project metadata and scripts
- Static HTML/CSS/JS files ready for deployment

### Custom Domain (Optional)

1. In your Vercel project dashboard, go to "Settings" → "Domains"
2. Add your custom domain
3. Follow DNS configuration instructions
4. Your app will be available at your custom domain

## Local Development

To run locally:

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Or use any static server
npx serve .
```

The app will be available at `http://localhost:3000`

## Using Local Models

To use local AI models:

1. Install Ollama: https://ollama.ai
2. Download models:
   ```bash
   ollama pull codellama  # or other models
   ```
3. Start Ollama service:
   ```bash
   ollama serve
   ```
4. In the app, click "💻 使用本地" to switch to local mode
5. Configure the local API endpoint (usually `http://localhost:11434/api/generate`)

## API Key Setup

Configure API keys for cloud models:

1. Click "⚙️ API 设置" in the sidebar
2. Enter your API keys:
   - Anthropic (Claude)
   - OpenAI
   - DeepSeek
   - Google Gemini
3. Keys are stored securely in browser local storage

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- JavaScript ES6+ support required
- Local storage enabled

## Security Notes

- API keys are stored in browser local storage
- All processing happens client-side
- No server-side data collection
- Local models run entirely on your machine

## Troubleshooting

### Common Issues

1. **API calls failing**: Check your API keys and network connectivity
2. **Local models not working**: Ensure Ollama service is running
3. **Deployment errors**: Check Vercel logs in the dashboard
4. **UI issues**: Clear browser cache and local storage

### Getting Help

- Check browser console for errors
- Verify API key formats
- Ensure proper CORS configuration for local development

## License

MIT License - see LICENSE file for details

## Contributing

Feel free to submit issues and enhancement requests!