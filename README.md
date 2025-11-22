# 12X Video Overview Tool

A professional web application that converts long-form content into narrated video overviews with TTS audio and slide presentations.

## Features

- **Multiple Input Methods**: Paste text, enter URLs, upload files (.txt, .pdf), or use voice input
- **AI-Powered Processing**: Automatic script generation with adaptive content length
- **OpenAI TTS Integration**: Professional text-to-speech narration
- **Slide Generation**: Automatic creation of professional slide presentations
- **Configurable Output**: Choose style (Informative/Neutral/Explanatory), tone (Formal/Conversational/Educational), and audience (General/Students/Professionals)
- **Real-time Status**: Track job progress in real-time
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: TailwindCSS + Radix UI components
- **Backend**: Supabase (PostgreSQL, Edge Functions, Storage)
- **TTS**: OpenAI Text-to-Speech API
- **Hosting**: Vercel (recommended) or any static hosting

## Quick Start

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/video-overview-tool.git
cd video-overview-tool

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Deployment

### Vercel (Recommended)

1. Push this repository to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy with one click

See [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) for detailed instructions.

### Build for Production

```bash
pnpm run build:prod
```

The build output will be in the `dist` folder.

## Project Structure

```
video-overview-tool/
├── src/
│   ├── App.tsx           # Main application component
│   ├── components/       # UI components
│   │   ├── ui/          # Radix UI primitives
│   │   └── VoiceInput.tsx
│   ├── lib/             # Utilities and helpers
│   └── hooks/           # Custom React hooks
├── public/              # Static assets
├── vercel.json          # Vercel configuration
└── package.json
```

## Configuration

### Vercel Settings

The `vercel.json` file includes:
- Build configuration for Vite
- SPA routing rewrites
- Security headers
- Asset caching (1 year for immutable files)

### Supabase Backend

The application uses a fully configured Supabase backend with:
- 9 Edge Functions for processing pipeline
- PostgreSQL database for job management
- Storage buckets for audio and slide outputs
- Rate limiting (10 jobs/day per user)

## API Reference

### Edge Functions

| Function | Purpose |
|----------|---------|
| create-job | Initialize new processing job |
| get-job-status | Monitor job progress |
| text-processor | Extract and process text content |
| pdf-extractor | Extract text from PDF files |
| script-generator | Generate narration scripts |
| slide-generator | Create slide content |
| slide-renderer | Render slides to HTML |
| tts-processor | Generate audio with OpenAI TTS |
| video-composer | Orchestrate video composition |

## Browser Support

- Chrome 33+
- Edge 79+
- Safari 14.1+
- Firefox (limited voice input support)

## License

MIT License - see LICENSE file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Support

For issues and feature requests, please use the GitHub issue tracker.
