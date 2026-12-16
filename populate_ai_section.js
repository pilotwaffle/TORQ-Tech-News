/**
 * Populate AI/ML Section Dynamically
 * Fetches AI/ML articles from data cache and displays them
 */

document.addEventListener('DOMContentLoaded', function() {
    populateAISection();
});

async function populateAISection() {
    try {
        // Fetch the data cache
        const response = await fetch('/data_cache.json');
        if (!response.ok) {
            console.log('Data cache not available yet');
            return;
        }

        const data = await response.json();
        const aiArticles = data.ai_ml_articles || [];

        if (aiArticles.length === 0) {
            console.log('No AI/ML articles available');
            return;
        }

        // Get the AI articles grid container
        const aiGrid = document.getElementById('ai-articles-grid');
        if (!aiGrid) {
            console.log('AI grid container not found');
            return;
        }

        // Clear existing placeholder content
        aiGrid.innerHTML = '';

        // Populate with AI/ML articles
        aiArticles.forEach((article, index) => {
            const articleCard = createAIArticleCard(article, index);
            aiGrid.appendChild(articleCard);
        });

        console.log(`Populated ${aiArticles.length} AI/ML articles`);
    } catch (error) {
        console.error('Error populating AI section:', error);
    }
}

function createAIArticleCard(article, index) {
    const card = document.createElement('article');
    card.className = 'article-card';
    card.style.background = 'white';

    // Use slug from data if available, otherwise generate from title
    let slug = article.slug;
    if (!slug || slug === 'NO SLUG') {
        slug = article.title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/^-+|-+$/g, '')
            .substring(0, 50);
    }

    // Add slug as data attribute
    card.dataset.slug = slug;

    const esc = escapeHtml;
    const imageUrl = safeImageUrl(article.image);

    card.innerHTML = `
        <div class="article-image">
            <img alt="${esc(article.title)}" src="${esc(imageUrl)}"/>
            <span class="category-badge" style="background: #0097A7;">${esc(article.category)}</span>
        </div>
        <div class="article-content">
            <h3 class="article-title">${esc(article.title)}</h3>
            <p class="article-excerpt">${esc(article.excerpt)}</p>
            <div class="article-footer">
                <div class="author-small">
                    <img alt="${esc(article.author)}" src="https://i.pravatar.cc/40?img=${index + 8}"/>
                    <span>${esc(article.author)}</span>
                </div>
                <span class="read-time">${Number(article.reading_time) || 5} min read</span>
            </div>
        </div>
    `;

    // Make card clickable
    card.style.cursor = 'pointer';
    card.addEventListener('click', function() {
        window.location.href = `/article/${encodeURIComponent(slug)}`;
    });

    return card;
}

// Keep identical to the copy in populate_main_articles.js: both scripts load on
// the home page and the later definition replaces this one.
function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

function safeImageUrl(url) {
    try {
        const u = new URL(String(url), window.location.origin);
        return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : '';
    } catch (e) {
        return '';
    }
}
