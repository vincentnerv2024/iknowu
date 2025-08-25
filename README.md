# LoveU - AI-Generated Romantic Short Story Hub 🌸

A beautiful, modern **Next.js web service** that creates AI-generated romantic short stories with the emotional depth and visual poetry of anime films like "Your Name" and "Weathering With You."

## ✨ What is LoveU?

LoveU is a **web service** (not just a website) that combines the power of AI with beautiful design to create emotionally resonant love stories. Users can select mood tags, themes, and settings to generate unique romantic narratives, or let the AI surprise them with random creations.

## 🚀 Why Next.js as a Web Service?

### **🔹 Why Next.js (Not Just Static HTML)**

- **SEO Friendly (SSR)**: Stories can be indexed by Google → organic traffic → growth
- **API Routes Built-in**: No separate backend needed, just `/api/generateStory.js`
- **Performance**: Blazing fast with static + dynamic pages
- **Deploy Anywhere**: Vercel, Netlify → zero-config scaling
- **TypeScript**: Full type safety and better development experience

### **🔹 Web Service vs Website**

- **Website**: Just pages with static content
- **Web Service**: User interaction + accounts + subscriptions + AI integration

**Your project = Story Spotify for love stories ❤️**

## 🎨 Features

### 🌟 Core Features
- **AI Story Generator**: GPT-4 powered story creation with tag selection
- **Tag Selection**: 20+ mood tags across 5 categories (Seasons, Weather, Locations, Emotions, Themes)
- **Random Generation**: "Surprise Me" feature for unexpected stories
- **Beautiful UI**: Modern design with Framer Motion animations
- **Responsive Design**: Works perfectly on all devices
- **API Ready**: Built-in API routes for story generation

### 🎭 Tag Categories
- **Seasons**: Spring, Summer, Autumn, Winter
- **Weather**: Rain, Snow, Sunshine, Storm
- **Locations**: Train, Beach, City, Countryside
- **Emotions**: First Love, Goodbye, Reunion, Longing
- **Themes**: Bittersweet, Hopeful, Melancholic, Joyful

### 💫 User Experience
- **Smooth Animations**: Beautiful transitions and hover effects
- **Glassmorphism Design**: Modern, elegant UI with backdrop blur
- **Gradient Accents**: Stunning color schemes throughout
- **Interactive Elements**: Engaging tag selection and story generation
- **Real-time Feedback**: Loading states and success notifications

## 🚀 Technology Stack

### Frontend
- **Next.js 14**: App Router with TypeScript
- **React 18**: Modern React with hooks
- **TypeScript**: Full type safety
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Beautiful animations
- **Lucide React**: Modern icon library

### Backend
- **Next.js API Routes**: Built-in backend functionality
- **OpenAI API**: GPT-4 for story generation
- **TypeScript**: Full type safety on backend

### Design Features
- **CSS Grid & Flexbox**: Modern layout systems
- **CSS Animations**: Smooth transitions and keyframes
- **Backdrop Filter**: Glassmorphism effects
- **Responsive Breakpoints**: Mobile-first approach

## 📁 Project Structure

```
loveu/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── generate-story/
│   │   │       └── route.ts      # AI story generation API
│   │   ├── globals.css           # Global styles
│   │   ├── layout.tsx            # Root layout
│   │   └── page.tsx              # Main page
│   ├── components/
│   │   ├── TagSelector.tsx       # Tag selection component
│   │   └── StoryCard.tsx         # Story display component
│   └── types/
│       └── index.ts              # TypeScript type definitions
├── package.json                  # Dependencies and scripts
├── tailwind.config.ts            # Tailwind configuration
├── tsconfig.json                 # TypeScript configuration
└── README.md                     # Project documentation
```

## 🎯 How It Works

### 1. **Tag Selection**
Users select mood tags from different categories to define the story's atmosphere and themes.

### 2. **AI Story Generation**
The system calls OpenAI GPT-4 API to create unique stories based on selected tags, ensuring emotional resonance.

### 3. **Story Display**
Generated stories are beautifully formatted and displayed with options to copy, share, or download.

### 4. **API Integration**
Built-in Next.js API routes handle all backend functionality without external dependencies.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- OpenAI API key (optional, falls back to templates)

### Installation
1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd loveu
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local and add your OpenAI API key
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔮 Future Enhancements

### Planned Features
- **User Accounts**: NextAuth.js integration
- **Subscription Tiers**: Stripe integration for premium features
- **Story Library**: Save and manage generated stories
- **AI Cover Images**: DALL-E integration for story illustrations
- **Social Features**: Share stories, like, comment system
- **Export Options**: PDF, EPUB, and social sharing

### Subscription Model
- **Free Tier**: X stories per day, basic templates
- **Premium Tier**: Unlimited stories, AI generation, HD features
- **Enterprise**: Custom branding, API access

## 🛠️ Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Code Style
- **TypeScript**: Strict type checking enabled
- **ESLint**: Code quality and consistency
- **Prettier**: Code formatting
- **Tailwind**: Utility-first CSS approach

## 📱 Browser Support

| Browser | Version | Support |
|---------|---------|---------|
| Chrome | 90+ | ✅ Full |
| Firefox | 88+ | ✅ Full |
| Safari | 14+ | ✅ Full |
| Edge | 90+ | ✅ Full |
| Mobile Safari | 14+ | ✅ Full |
| Chrome Mobile | 90+ | ✅ Full |

## 🚀 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect to Vercel
3. Add environment variables
4. Deploy automatically

### Other Platforms
- **Netlify**: Full support
- **Railway**: Full support
- **AWS**: Full support
- **Docker**: Containerized deployment

## 🤝 Contributing

### Development Guidelines
1. **Code Style**: Follow TypeScript and ESLint rules
2. **Responsive Design**: Test on multiple devices
3. **Accessibility**: Ensure keyboard navigation
4. **Performance**: Optimize for speed
5. **Testing**: Write tests for critical functionality

### Adding New Features
1. **Plan**: Define the feature scope
2. **Implement**: Add TypeScript interfaces and components
3. **Test**: Verify on different devices
4. **Document**: Update README and types

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- **Next.js Team**: Amazing framework
- **OpenAI**: GPT-4 API for story generation
- **Framer Motion**: Beautiful animations
- **Tailwind CSS**: Utility-first CSS
- **Community**: Open source contributors

## 📞 Support

- **Issues**: Report bugs via GitHub Issues
- **Features**: Request new features via GitHub Discussions
- **Questions**: Ask questions in GitHub Discussions

---

**Made with ❤️ for love stories everywhere**

*LoveU - Where AI meets the heart to craft beautiful narratives*

## 🔑 Environment Variables

Create a `.env.local` file with:

```env
# OpenAI API Key for AI story generation
OPENAI_API_KEY=your_openai_api_key_here

# App URL for deployment
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Note**: Without an OpenAI API key, the app will use beautiful template-based stories as a fallback.
