// Recipe Finder App - JavaScript

// API Configuration
const API_KEY = 'a2ede43914674f4db04df994a0f45f05'; // Replace with your actual API key
const BASE_URL = 'https://api.spoonacular.com/recipes';
const API_REQUESTS_LEFT = 150; // Free tier daily limit

// State Management
const appState = {
    currentSearch: '',
    currentFilters: {
        mealType: ['main course'],
        maxTime: 120,
        maxCalories: 1000,
        diet: []
    },
    currentRecipes: [],
    currentPage: 1,
    totalPages: 1,
    isLoading: false,
    currentModalRecipe: null
};

// DOM Elements
const elements = {
    // Search
    searchInput: document.getElementById('search-input'),
    searchBtn: document.getElementById('search-btn'),
    clearSearch: document.getElementById('clear-search'),
    
    // Filters
    mealTypeCheckboxes: document.querySelectorAll('input[name="mealType"]'),
    dietCheckboxes: document.querySelectorAll('input[name="diet"]'),
    cookingTimeSlider: document.getElementById('cooking-time'),
    caloriesSlider: document.getElementById('calories'),
    timeValue: document.getElementById('time-value'),
    calorieValue: document.getElementById('calorie-value'),
    applyFiltersBtn: document.getElementById('apply-filters'),
    resetFiltersBtn: document.getElementById('reset-filters'),
    
    // Recipes Display
    recipesGrid: document.getElementById('recipes-grid'),
    resultsCount: document.getElementById('results-count'),
    loadingState: document.getElementById('loading'),
    errorState: document.getElementById('error-state'),
    emptyState: document.getElementById('empty-state'),
    errorMessage: document.getElementById('error-message'),
    retryBtn: document.getElementById('retry-btn'),
    sortSelect: document.getElementById('sort-by'),
    
    // Pagination
    pagination: document.getElementById('pagination'),
    prevPageBtn: document.getElementById('prev-page'),
    nextPageBtn: document.getElementById('next-page'),
    currentPageEl: document.getElementById('current-page'),
    totalPagesEl: document.getElementById('total-pages'),
    
    // Modal
    modal: document.getElementById('recipe-modal'),
    closeModal: document.getElementById('close-modal'),
    modalTitle: document.getElementById('modal-title'),
    modalTime: document.getElementById('modal-time'),
    modalServings: document.getElementById('modal-servings'),
    modalCalories: document.getElementById('modal-calories'),
    modalImage: document.getElementById('modal-image'),
    ingredientsList: document.getElementById('ingredients-list'),
    instructionsList: document.getElementById('instructions-list'),
    nutritionGrid: document.getElementById('nutrition-grid'),
    servingsCount: document.getElementById('servings-count'),
    decreaseServings: document.getElementById('decrease-servings'),
    increaseServings: document.getElementById('increase-servings'),
    saveRecipeBtn: document.getElementById('save-recipe'),
    shareRecipeBtn: document.getElementById('share-recipe'),
    viewSourceBtn: document.getElementById('view-source'),
    
    // Tabs
    tabBtns: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content')
};

// ============================================
// 1. API INTEGRATION FUNCTIONS
// ============================================

/**
 * Fetch recipes from Spoonacular API
 */
async function fetchRecipes(searchTerm = '', page = 1) {
    // Show loading state
    showLoading();
    
    // Build query parameters
    const params = new URLSearchParams({
        apiKey: API_KEY,
        number: 12, // Results per page
        offset: (page - 1) * 12,
        addRecipeInformation: true,
        fillIngredients: true
    });
    
    // Add search term if provided
    if (searchTerm.trim()) {
        params.append('query', searchTerm);
        appState.currentSearch = searchTerm;
    }
    
    // Add meal type filters
    if (appState.currentFilters.mealType.length > 0) {
        params.append('type', appState.currentFilters.mealType.join(','));
    }
    
    // Add diet filters
    if (appState.currentFilters.diet.length > 0) {
        params.append('diet', appState.currentFilters.diet.join(','));
    }
    
    // Add max cooking time
    if (appState.currentFilters.maxTime > 0) {
        params.append('maxReadyTime', appState.currentFilters.maxTime);
    }
    
    // Add max calories (this requires a different endpoint for complex search)
    if (appState.currentFilters.maxCalories > 0) {
        params.append('maxCalories', appState.currentFilters.maxCalories);
    }
    
    try {
        // For complex filtering, use complexSearch endpoint
        const response = await fetch(`${BASE_URL}/complexSearch?${params}`);
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Hide loading state
        hideLoading();
        
        // If we have results, fetch detailed information for each recipe
        if (data.results && data.results.length > 0) {
            const recipeIds = data.results.map(recipe => recipe.id);
            const detailedRecipes = await fetchRecipeDetails(recipeIds);
            
            // Apply sorting
            const sortedRecipes = applySorting(detailedRecipes);
            
            // Update state
            appState.currentRecipes = sortedRecipes;
            appState.currentPage = page;
            appState.totalPages = Math.ceil(data.totalResults / 12);
            
            // Display recipes
            displayRecipes(sortedRecipes);
            updatePagination();
            updateResultsCount(data.totalResults);
            
        } else {
            // No results found
            showEmptyState();
        }
        
    } catch (error) {
        console.error('Error fetching recipes:', error);
        showError('Failed to fetch recipes. Please check your connection and try again.');
    }
}

/**
 * Fetch detailed information for specific recipes
 */
async function fetchRecipeDetails(recipeIds) {
    try {
        const params = new URLSearchParams({
            apiKey: API_KEY,
            ids: recipeIds.join(','),
            includeNutrition: true
        });
        
        const response = await fetch(`${BASE_URL}/informationBulk?${params}`);
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }
        
        return await response.json();
        
    } catch (error) {
        console.error('Error fetching recipe details:', error);
        // Return basic info if detailed fetch fails
        return recipeIds.map(id => ({ id, title: 'Recipe details unavailable' }));
    }
}

/**
 * Fetch detailed information for a single recipe
 */
async function fetchRecipeById(id) {
    try {
        const params = new URLSearchParams({
            apiKey: API_KEY,
            includeNutrition: true
        });
        
        const response = await fetch(`${BASE_URL}/${id}/information?${params}`);
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }
        
        return await response.json();
        
    } catch (error) {
        console.error('Error fetching recipe by ID:', error);
        showError('Failed to load recipe details.');
        return null;
    }
}

// ============================================
// 2. SEARCH AND FILTER FUNCTIONS
// ============================================

/**
 * Apply filters to current recipes
 */
function applyFilters() {
    // Get selected meal types
    const selectedMealTypes = Array.from(elements.mealTypeCheckboxes)
        .filter(checkbox => checkbox.checked)
        .map(checkbox => checkbox.value);
    
    // Get selected diets
    const selectedDiets = Array.from(elements.dietCheckboxes)
        .filter(checkbox => checkbox.checked)
        .map(checkbox => checkbox.value);
    
    // Get slider values
    const maxTime = parseInt(elements.cookingTimeSlider.value);
    const maxCalories = parseInt(elements.caloriesSlider.value);
    
    // Update state
    appState.currentFilters = {
        mealType: selectedMealTypes,
        maxTime: maxTime,
        maxCalories: maxCalories,
        diet: selectedDiets
    };
    
    // Update UI
    elements.timeValue.textContent = `${maxTime} mins`;
    elements.calorieValue.textContent = `${maxCalories} cal`;
    
    // Fetch recipes with new filters
    fetchRecipes(appState.currentSearch, 1);
}

/**
 * Reset all filters to default
 */
function resetFilters() {
    // Reset checkboxes
    elements.mealTypeCheckboxes.forEach(checkbox => {
        checkbox.checked = checkbox.value === 'main course';
    });
    
    elements.dietCheckboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Reset sliders
    elements.cookingTimeSlider.value = 120;
    elements.caloriesSlider.value = 1000;
    
    // Update UI
    elements.timeValue.textContent = '120 mins';
    elements.calorieValue.textContent = '1000 cal';
    
    // Reset state
    appState.currentFilters = {
        mealType: ['main course'],
        maxTime: 120,
        maxCalories: 1000,
        diet: []
    };
    
    // Fetch with default filters
    fetchRecipes(appState.currentSearch, 1);
}

/**
 * Apply sorting to recipes
 */
function applySorting(recipes) {
    const sortBy = elements.sortSelect.value;
    
    const sortedRecipes = [...recipes].sort((a, b) => {
        switch (sortBy) {
            case 'time':
                return (a.readyInMinutes || 0) - (b.readyInMinutes || 0);
            
            case 'calories':
                return (a.nutrition?.nutrients?.[0]?.amount || 0) - 
                       (b.nutrition?.nutrients?.[0]?.amount || 0);
            
            case 'health':
                return (b.healthScore || 0) - (a.healthScore || 0);
            
            case 'popularity':
            default:
                return (b.aggregateLikes || 0) - (a.aggregateLikes || 0);
        }
    });
    
    return sortedRecipes;
}

// ============================================
// 3. UI DISPLAY FUNCTIONS
// ============================================

/**
 * Display recipes in the grid
 */
function displayRecipes(recipes) {
    if (!recipes || recipes.length === 0) {
        showEmptyState();
        return;
    }
    
    // Hide empty/error states
    hideEmptyState();
    hideErrorState();
    
    // Clear existing recipes
    elements.recipesGrid.innerHTML = '';
    
    // Create recipe cards
    recipes.forEach(recipe => {
        const recipeCard = createRecipeCard(recipe);
        elements.recipesGrid.appendChild(recipeCard);
    });
}

/**
 * Create a recipe card element
 */
function createRecipeCard(recipe) {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.dataset.id = recipe.id;
    
    // Prepare tags
    const tags = [];
    if (recipe.vegetarian) tags.push({ text: 'Vegetarian', class: 'vegetarian' });
    if (recipe.vegan) tags.push({ text: 'Vegan', class: 'vegan' });
    if (recipe.glutenFree) tags.push({ text: 'Gluten Free', class: 'gluten-free' });
    if (recipe.dairyFree) tags.push({ text: 'Dairy Free', class: 'dairy-free' });
    
    // Get image or use placeholder
    const imageUrl = recipe.image || 'https://via.placeholder.com/400x300?text=No+Image';
    
    // Calculate calories if available
    const calories = recipe.nutrition?.nutrients?.find(n => n.name === 'Calories');
    
    card.innerHTML = `
        <div class="recipe-image">
            <img src="${imageUrl}" alt="${recipe.title}" loading="lazy">
        </div>
        <div class="recipe-content">
            <h3 class="recipe-title">${recipe.title}</h3>
            <p class="recipe-description">${recipe.summary?.replace(/<[^>]*>/g, '').substring(0, 150)}...</p>
            
            <div class="recipe-meta">
                <div class="meta-item">
                    <i class="fas fa-clock"></i>
                    <span>${recipe.readyInMinutes || 'N/A'} mins</span>
                </div>
                <div class="meta-item">
                    <i class="fas fa-users"></i>
                    <span>${recipe.servings || 'N/A'} servings</span>
                </div>
                <div class="meta-item">
                    <i class="fas fa-fire"></i>
                    <span>${calories ? Math.round(calories.amount) : 'N/A'} cal</span>
                </div>
            </div>
            
            ${tags.length > 0 ? `
                <div class="recipe-tags">
                    ${tags.map(tag => `<span class="tag ${tag.class}">${tag.text}</span>`).join('')}
                </div>
            ` : ''}
        </div>
    `;
    
    // Add click event to open modal
    card.addEventListener('click', () => openRecipeModal(recipe.id));
    
    return card;
}

/**
 * Open recipe modal with detailed information
 */
async function openRecipeModal(recipeId) {
    // Show loading in modal
    elements.modalTitle.textContent = 'Loading...';
    elements.modalImage.src = '';
    elements.ingredientsList.innerHTML = '';
    elements.instructionsList.innerHTML = '';
    elements.nutritionGrid.innerHTML = '';
    
    // Show modal
    elements.modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Fetch recipe details
    const recipe = await fetchRecipeById(recipeId);
    
    if (!recipe) return;
    
    // Store current recipe in state
    appState.currentModalRecipe = recipe;
    
    // Update modal content
    updateModalContent(recipe);
}

/**
 * Update modal content with recipe details
 */
function updateModalContent(recipe) {
    // Update basic info
    elements.modalTitle.textContent = recipe.title;
    elements.modalTime.textContent = recipe.readyInMinutes || 'N/A';
    elements.modalServings.textContent = recipe.servings || 4;
    elements.servingsCount.textContent = recipe.servings || 4;
    
    // Update image
    if (recipe.image) {
        elements.modalImage.src = recipe.image;
        elements.modalImage.alt = recipe.title;
    }
    
    // Calculate calories
    const calories = recipe.nutrition?.nutrients?.find(n => n.name === 'Calories');
    elements.modalCalories.textContent = calories ? Math.round(calories.amount) : 'N/A';
    
    // Update ingredients
    elements.ingredientsList.innerHTML = '';
    if (recipe.extendedIngredients) {
        recipe.extendedIngredients.forEach(ingredient => {
            const li = document.createElement('li');
            li.textContent = `${ingredient.amount} ${ingredient.unit} ${ingredient.name}`;
            elements.ingredientsList.appendChild(li);
        });
    }
    
    // Update instructions
    elements.instructionsList.innerHTML = '';
    if (recipe.analyzedInstructions?.[0]?.steps) {
        recipe.analyzedInstructions[0].steps.forEach(step => {
            const li = document.createElement('li');
            li.textContent = step.step;
            elements.instructionsList.appendChild(li);
        });
    }
    
    // Update nutrition
    elements.nutritionGrid.innerHTML = '';
    if (recipe.nutrition?.nutrients) {
        const importantNutrients = recipe.nutrition.nutrients.filter(n => 
            ['Calories', 'Protein', 'Carbohydrates', 'Fat', 'Fiber', 'Sugar'].includes(n.name)
        );
        
        importantNutrients.forEach(nutrient => {
            const div = document.createElement('div');
            div.className = 'nutrition-item';
            div.innerHTML = `
                <div class="nutrition-value">${Math.round(nutrient.amount)}${nutrient.unit}</div>
                <div class="nutrition-label">${nutrient.name}</div>
            `;
            elements.nutritionGrid.appendChild(div);
        });
    }
    
    // Update view source link
    if (recipe.sourceUrl) {
        elements.viewSourceBtn.href = recipe.sourceUrl;
        elements.viewSourceBtn.style.display = 'inline-flex';
    } else {
        elements.viewSourceBtn.style.display = 'none';
    }
}

/**
 * Update servings in modal
 */
function updateServings(newServings) {
    if (!appState.currentModalRecipe) return;
    
    const recipe = appState.currentModalRecipe;
    const oldServings = recipe.servings || 4;
    const ratio = newServings / oldServings;
    
    // Update servings count
    elements.modalServings.textContent = newServings;
    elements.servingsCount.textContent = newServings;
    
    // Update ingredients
    elements.ingredientsList.innerHTML = '';
    if (recipe.extendedIngredients) {
        recipe.extendedIngredients.forEach(ingredient => {
            const li = document.createElement('li');
            const newAmount = ingredient.amount * ratio;
            li.textContent = `${newAmount.toFixed(1)} ${ingredient.unit} ${ingredient.name}`;
            elements.ingredientsList.appendChild(li);
        });
    }
    
    // Update calories if available
    const calories = recipe.nutrition?.nutrients?.find(n => n.name === 'Calories');
    if (calories) {
        const newCalories = calories.amount * ratio;
        elements.modalCalories.textContent = Math.round(newCalories);
    }
}

// ============================================
// 4. UI STATE MANAGEMENT FUNCTIONS
// ============================================

function showLoading() {
    elements.loadingState.style.display = 'block';
    elements.recipesGrid.style.display = 'none';
    elements.pagination.style.display = 'none';
    hideErrorState();
    hideEmptyState();
    appState.isLoading = true;
}

function hideLoading() {
    elements.loadingState.style.display = 'none';
    elements.recipesGrid.style.display = 'grid';
    appState.isLoading = false;
}

function showError(message) {
    elements.errorState.style.display = 'block';
    elements.errorMessage.textContent = message;
    elements.recipesGrid.style.display = 'none';
    elements.pagination.style.display = 'none';
    hideLoading();
    hideEmptyState();
}

function hideErrorState() {
    elements.errorState.style.display = 'none';
}

function showEmptyState() {
    elements.emptyState.style.display = 'block';
    elements.recipesGrid.style.display = 'none';
    elements.pagination.style.display = 'none';
    hideLoading();
    hideErrorState();
}

function hideEmptyState() {
    elements.emptyState.style.display = 'none';
}

function updateResultsCount(count) {
    elements.resultsCount.textContent = `${count} recipe${count !== 1 ? 's' : ''} found`;
}

function updatePagination() {
    if (appState.totalPages > 1) {
        elements.pagination.style.display = 'flex';
        elements.currentPageEl.textContent = appState.currentPage;
        elements.totalPagesEl.textContent = appState.totalPages;
        
        elements.prevPageBtn.disabled = appState.currentPage === 1;
        elements.nextPageBtn.disabled = appState.currentPage === appState.totalPages;
    } else {
        elements.pagination.style.display = 'none';
    }
}

// ============================================
// 5. EVENT LISTENERS
// ============================================

// Search functionality
elements.searchBtn.addEventListener('click', () => {
    const searchTerm = elements.searchInput.value.trim();
    if (searchTerm) {
        fetchRecipes(searchTerm, 1);
    }
});

elements.searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const searchTerm = elements.searchInput.value.trim();
        if (searchTerm) {
            fetchRecipes(searchTerm, 1);
        }
    }
});

elements.clearSearch.addEventListener('click', () => {
    elements.searchInput.value = '';
    elements.searchInput.focus();
});

// Filter functionality
elements.applyFiltersBtn.addEventListener('click', applyFilters);
elements.resetFiltersBtn.addEventListener('click', resetFilters);

// Slider updates
elements.cookingTimeSlider.addEventListener('input', (e) => {
    elements.timeValue.textContent = `${e.target.value} mins`;
});

elements.caloriesSlider.addEventListener('input', (e) => {
    elements.calorieValue.textContent = `${e.target.value} cal`;
});

// Sorting
elements.sortSelect.addEventListener('change', () => {
    const sortedRecipes = applySorting(appState.currentRecipes);
    displayRecipes(sortedRecipes);
});

// Pagination
elements.prevPageBtn.addEventListener('click', () => {
    if (appState.currentPage > 1) {
        fetchRecipes(appState.currentSearch, appState.currentPage - 1);
    }
});

elements.nextPageBtn.addEventListener('click', () => {
    if (appState.currentPage < appState.totalPages) {
        fetchRecipes(appState.currentSearch, appState.currentPage + 1);
    }
});

// Modal functionality
elements.closeModal.addEventListener('click', () => {
    elements.modal.style.display = 'none';
    document.body.style.overflow = 'auto';
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === elements.modal) {
        elements.modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Tab switching
elements.tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all tabs
        elements.tabBtns.forEach(b => b.classList.remove('active'));
        elements.tabContents.forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked tab
        btn.classList.add('active');
        const tabId = btn.dataset.tab;
        document.getElementById(`${tabId}-tab`).classList.add('active');
    });
});

// Servings adjustment
elements.decreaseServings.addEventListener('click', () => {
    let current = parseInt(elements.servingsCount.textContent);
    if (current > 1) {
        updateServings(current - 1);
    }
});

elements.increaseServings.addEventListener('click', () => {
    let current = parseInt(elements.servingsCount.textContent);
    updateServings(current + 1);
});

// Save recipe (local storage)
elements.saveRecipeBtn.addEventListener('click', () => {
    if (!appState.currentModalRecipe) return;
    
    const savedRecipes = JSON.parse(localStorage.getItem('savedRecipes') || '[]');
    
    // Check if already saved
    if (!savedRecipes.some(r => r.id === appState.currentModalRecipe.id)) {
        savedRecipes.push({
            id: appState.currentModalRecipe.id,
            title: appState.currentModalRecipe.title,
            image: appState.currentModalRecipe.image,
            dateSaved: new Date().toISOString()
        });
        
        localStorage.setItem('savedRecipes', JSON.stringify(savedRecipes));
        
        // Update button
        elements.saveRecipeBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
        elements.saveRecipeBtn.disabled = true;
        
        setTimeout(() => {
            elements.saveRecipeBtn.innerHTML = '<i class="far fa-bookmark"></i> Save Recipe';
            elements.saveRecipeBtn.disabled = false;
        }, 2000);
    }
});

// Share recipe
elements.shareRecipeBtn.addEventListener('click', () => {
    if (!appState.currentModalRecipe) return;
    
    const recipeUrl = appState.currentModalRecipe.sourceUrl || window.location.href;
    const recipeTitle = appState.currentModalRecipe.title;
    
    if (navigator.share) {
        navigator.share({
            title: recipeTitle,
            text: `Check out this recipe: ${recipeTitle}`,
            url: recipeUrl
        });
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(`${recipeTitle}: ${recipeUrl}`)
            .then(() => {
                const originalText = elements.shareRecipeBtn.innerHTML;
                elements.shareRecipeBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
                setTimeout(() => {
                    elements.shareRecipeBtn.innerHTML = originalText;
                }, 2000);
            });
    }
});

// Retry button
elements.retryBtn.addEventListener('click', () => {
    fetchRecipes(appState.currentSearch, appState.currentPage);
});

// ============================================
// 6. INITIALIZATION
// ============================================

// Initialize the app
function init() {
    // Load initial recipes on page load
    fetchRecipes('pasta', 1);
    
    // Add event listener for search tips
    document.querySelectorAll('.search-tips .tip').forEach(tip => {
        tip.addEventListener('click', () => {
            elements.searchInput.value = tip.textContent;
            fetchRecipes(tip.textContent, 1);
        });
    });
    
    // Initialize filter sliders
    elements.timeValue.textContent = `${elements.cookingTimeSlider.value} mins`;
    elements.calorieValue.textContent = `${elements.caloriesSlider.value} cal`;
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// API Usage Note
console.log(`
=====================================
Recipe Finder App Initialized!
API Key: ${API_KEY ? 'Configured' : 'Not configured'}
Daily Requests Left: ${API_REQUESTS_LEFT}
=====================================

To get your own API key:
1. Go to https://spoonacular.com/food-api
2. Sign up for a free account
3. Get your API key from the dashboard
4. Replace 'YOUR_SPOONACULAR_API_KEY' in script.js
`);