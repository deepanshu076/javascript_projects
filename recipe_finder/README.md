A beautiful, fully-functional recipe finder application built with vanilla JavaScript that integrates with the Spoonacular API. Search, filter, and discover delicious recipes from around the world!

## ✨ Features

### 🔍 **Smart Search**
- Real-time recipe search with instant results
- Search suggestions and tips
- Clear search functionality

### 🎯 **Advanced Filtering**
- Filter by meal type (Main Course, Dessert, Appetizer, etc.)
- Filter by cooking time (0-180 minutes)
- Filter by calories (0-2000 calories)
- Filter by dietary preferences (Vegetarian, Vegan, Gluten-Free, etc.)
- Apply multiple filters simultaneously

### 📱 **Beautiful UI**
- Fully responsive design (mobile, tablet, desktop)
- Clean, modern interface with smooth animations
- Recipe cards with images, descriptions, and metadata
- Interactive modal for detailed recipe view

### 📊 **Detailed Recipe View**
- Complete ingredient lists with measurements
- Step-by-step cooking instructions
- Nutrition facts and calorie information
- Adjustable servings (ingredients auto-adjust)
- Save recipes to local storage
- Share recipes with friends

### ⚡ **Performance**
- Lazy loading of images
- Efficient API calls with caching
- Smooth animations and transitions
- Error handling and loading states

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Spoonacular API key (free tier available)

### Installation
1. **Get your API Key:**
   - Visit [Spoonacular API](https://spoonacular.com/food-api)
   - Sign up for a free account
   - Get your API key from the dashboard

2. **Set up the project:**
   ```bash
   # Clone or download the project
   git clone https://github.com/yourusername/recipe-finder.git
   cd recipe-finder
Configure the API Key:

Open script.js

Find line 5: const API_KEY = 'YOUR_SPOONACULAR_API_KEY';

Replace with your actual API key

Run the app:

Open index.html in your browser

That's it! No build process required

📁 Project Structure
text
recipe-finder/
│
├── index.html          # Main HTML structure
├── style.css           # All styling and animations
├── script.js           # JavaScript logic (API, search, filters)
├── README.md           # This documentation
│
├── 📦 FEATURES
│   ├── API Integration with Spoonacular
│   ├── Search functionality
│   ├── Advanced filtering system
│   ├── Recipe modal with tabs
│   ├── Local storage for saved recipes
│   ├── Responsive design
│   │
│   └── UI COMPONENTS:
│       - Search bar with suggestions
│       - Filter sidebar with sliders/checkboxes
│       - Recipe grid with cards
│       - Detailed recipe modal
│       - Pagination controls
│       - Loading/error/empty states
🔧 Technical Implementation
🛠️ Technologies Used
HTML5 - Semantic markup

CSS3 - Modern styling (Grid, Flexbox, Variables, Animations)

Vanilla JavaScript - No frameworks or libraries

Spoonacular API - Recipe data source

Local Storage - Save favorite recipes

Font Awesome - Icons

Google Fonts - Typography

📚 Key JavaScript Concepts Demonstrated
API Integration - Fetch, async/await, error handling

DOM Manipulation - Dynamic content creation and updates

Event Handling - User interactions and form submissions

State Management - Track search, filters, pagination

Local Storage - Save/retrieve user data

Array Methods - Filter, map, reduce, sort

ES6+ Features - Arrow functions, template literals, destructuring

🎨 CSS Features
CSS Grid & Flexbox - Modern layout techniques

CSS Variables - Consistent theming

Animations & Transitions - Smooth user experience

Responsive Design - Mobile-first approach

Custom Checkboxes/Sliders - Enhanced form elements

🔑 API Configuration
Free Tier Limits
150 requests per day

Rate limiting: 1 request per second

Recipe information: Basic and detailed endpoints

API Endpoints Used
Complex Search - Search recipes with filters

Recipe Information Bulk - Get details for multiple recipes

Recipe Information - Get detailed info for single recipe

Error Handling
Network error detection

API quota exceeded warnings

Graceful fallbacks for missing data

User-friendly error messages

📱 Responsive Design
The app works perfectly on all devices:

Desktop (≥ 1024px)
Sidebar filters on the left

Recipe grid with 3-4 columns

Full-featured modal

Tablet (768px - 1023px)
Stacked layout

Recipe grid with 2 columns

Optimized modal

Mobile (≤ 767px)
Single column layout

Touch-friendly buttons

Simplified filters

Full-screen modal

💾 Local Storage
The app saves:

Favorite recipes - User's saved recipes

Search history - Recent searches (optional)

Filter preferences - Last used filters

🎯 Learning Objectives
By building this project, you'll learn:

API Integration
How to work with third-party APIs

API key management and security

Handling API responses and errors

Rate limiting and quota management

Search & Filtering
Implementing search functionality

Building complex filter systems

Real-time filtering with multiple criteria

Sorting and pagination

UI/UX Design
Creating intuitive search interfaces

Designing responsive layouts

Implementing loading states and feedback

Building accessible web applications

JavaScript Fundamentals
Asynchronous programming with async/await

DOM manipulation and event handling

State management in vanilla JS

Local storage and data persistence

🚀 Future Enhancements
Planned Features
User Authentication - Create accounts and save preferences

Recipe Collections - Create custom recipe collections

Meal Planning - Plan meals for the week

Shopping List - Generate shopping lists from recipes

Advanced Search - Search by ingredients you have

Recipe Ratings & Reviews - User feedback system

Cooking Timer - Built-in timer for recipes

Video Tutorials - Integrate cooking videos

Multi-language Support - Translate recipes

Offline Mode - Cache recipes for offline use

Technical Improvements
Service Workers - Progressive Web App features

IndexedDB - Better offline storage

Web Components - Reusable UI components

Testing - Unit and integration tests

Performance Optimization - Code splitting, lazy loading

🐛 Troubleshooting
Common Issues
API Key Not Working
Check if API key is correctly inserted

Wait a few minutes after getting the key (activation delay)

Check API quota usage in Spoonacular dashboard

No Results Found
Try simpler search terms

Check if filters are too restrictive

Ensure internet connection is working

Layout Issues
Clear browser cache

Check browser console for errors (F12)

Ensure all files are in the same directory

Images Not Loading
Check if API responses contain image URLs

Verify internet connection

Some recipes might not have images

Browser Compatibility
✅ Chrome 60+

✅ Firefox 55+

✅ Safari 11+

✅ Edge 79+

✅ Opera 50+

🤝 Contributing
Fork the repository

Create a feature branch (git checkout -b feature/AmazingFeature)

Commit your changes (git commit -m 'Add some AmazingFeature')

Push to the branch (git push origin feature/AmazingFeature)

Open a Pull Request

📝 License
This project is licensed under the MIT License - see the LICENSE file for details.

🙏 Acknowledgments
Spoonacular API for providing the recipe data

Font Awesome for the beautiful icons

Google Fonts for typography

All recipe creators who share their delicious recipes

🎉 Happy Cooking!
Whether you're a beginner cook or an experienced chef, this app will help you discover amazing recipes. Search, filter, save, and cook your way to delicious meals!

Pro Tip: Try searching for "quick dinner" when you're short on time! 🍝

Note: The free Spoonacular API has a limit of 150 requests per day. For unlimited access, consider upgrading to a paid plan.

text

---

## **5. Getting Your API Key**

### **Steps to Get Spoonacular API Key:**

1. **Visit**: https://spoonacular.com/food-api
2. **Click** "Get a Free API Key"
3. **Sign up** with email
4. **Check your email** for API key
5. **Replace** in `script.js` line 5:
   ```javascript
   const API_KEY = 'YOUR_SPOONACULAR_API_KEY'; // ← Replace this
Free Tier Limits:
✅ 150 requests per day

✅ Rate limiting: 1 request/second

✅ Access to all endpoints

✅ Perfect for learning/testing

What You'll Learn:
1. API Integration
Making HTTP requests with Fetch API

Handling async operations with async/await

Parsing JSON responses

Error handling and retry logic

2. Search & Filter Implementation
Real-time search functionality

Complex filtering with multiple criteria

Sorting algorithms

Pagination implementation

3. UI/UX Design
Creating intuitive search interfaces

Responsive grid layouts

Modal/dialog implementation

Loading states and feedback

4. State Management
Managing application state

Local storage for persistence

URL parameter handling

Filter state synchronization

Quick Start:
Save all three files in one folder

Get your Spoonacular API key

Insert API key in script.js

Open index.html in browser

Search for "pasta" or "chicken"

Testing the App:
Try these searches:

"vegetarian lasagna"

"quick breakfast"

"low calorie dessert"

"chicken curry"

Features to Explore:
Search - Type any ingredient or dish

Filters - Use sliders and checkboxes

Sorting - Sort by time, calories, or popularity

Recipe Details - Click any recipe card

Save Recipes - Click bookmark in modal

Adjust Servings - Change servings in modal

The app is fully functional and ready to use! 🚀