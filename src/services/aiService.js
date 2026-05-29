// Levenshtein Distance for fuzzy string matching
const getLevenshteinDistance = (a, b) => {
  const tmp = [];
  let i, j;
  for (i = 0; i <= a.length; i++) {
    tmp.push([i]);
  }
  for (j = 0; j <= b.length; j++) {
    tmp[0][j] = j;
  }
  for (i = 1; i <= a.length; i++) {
    for (j = 1; j <= b.length; j++) {
      tmp[i][j] = Math.min(
        tmp[i - 1][j] + 1,
        tmp[i][j - 1] + 1,
        tmp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return tmp[a.length][b.length];
};

// Fuzzy match a search term against a list of products
const findBestProductMatch = (spokenName, products) => {
  if (!spokenName || products.length === 0) return null;
  
  const cleanedSpoken = spokenName.trim().toLowerCase();
  
  let bestMatch = null;
  let highestScore = 0; // closer to 1 is better

  products.forEach(product => {
    const prodName = product.name.toLowerCase();
    
    // Direct inclusion check
    if (prodName === cleanedSpoken) {
      highestScore = 1.0;
      bestMatch = product;
      return;
    }
    
    if (prodName.includes(cleanedSpoken) || cleanedSpoken.includes(prodName)) {
      const overlapScore = Math.min(cleanedSpoken.length, prodName.length) / Math.max(cleanedSpoken.length, prodName.length);
      const score = 0.8 + (overlapScore * 0.15);
      if (score > highestScore) {
        highestScore = score;
        bestMatch = product;
      }
    }
    
    // Levenshtein distance check (normalized)
    const distance = getLevenshteinDistance(cleanedSpoken, prodName);
    const maxLen = Math.max(cleanedSpoken.length, prodName.length);
    const score = 1 - (distance / maxLen);
    
    if (score > highestScore) {
      highestScore = score;
      bestMatch = product;
    }
  });

  // Only return if confidence is high enough (e.g. > 0.45)
  return highestScore > 0.45 ? { product: bestMatch, confidence: highestScore } : null;
};

export const aiService = {
  /**
   * Parses voice command text like: "2 Coca Cola, 1 Dairy Milk and 3 chips"
   * Returns list of { product, quantity }
   */
  parseVoiceCommand: (transcript, products) => {
    if (!transcript) return [];
    
    // Standardize text
    let text = transcript.toLowerCase();
    
    // Normalize number words to digits for common ones
    const numberMap = {
      'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
      'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10
    };
    
    Object.keys(numberMap).forEach(word => {
      text = text.replace(new RegExp(`\\b${word}\\b`, 'g'), numberMap[word]);
    });

    // Split items by commas, "and", "plus" or "+"
    const chunks = text.split(/,|\band\b|\bplus\b|\+/g).map(s => s.trim()).filter(Boolean);
    const parsedItems = [];

    chunks.forEach(chunk => {
      // Pattern 1: [number] [product name] (e.g. "2 coca cola")
      // Pattern 2: [product name] [number] (e.g. "coca cola 2")
      const matchLeadingNum = chunk.match(/^(\d+)\s+(.+)$/);
      const matchTrailingNum = chunk.match(/^(.+?)\s+(\d+)$/);

      let quantity = 1;
      let namePhrase = chunk;

      if (matchLeadingNum) {
        quantity = parseInt(matchLeadingNum[1], 10);
        namePhrase = matchLeadingNum[2];
      } else if (matchTrailingNum) {
        quantity = parseInt(matchTrailingNum[2], 10);
        namePhrase = matchTrailingNum[1];
      }

      // Find match
      const matched = findBestProductMatch(namePhrase, products);
      if (matched) {
        parsedItems.push({
          product: matched.product,
          quantity,
          confidence: matched.confidence
        });
      }
    });

    return parsedItems;
  },

  /**
   * Process chatbot request from the Shopkeeper Dashboard
   */
  getChatbotResponse: (queryText, data = {}) => {
    const q = queryText.toLowerCase().trim();
    const { products = [], bills = [], analytics = [] } = data;
    
    // Today's summary
    const todayStr = new Date().toISOString().split('T')[0];
    const todayBills = bills.filter(b => b.createdAt.startsWith(todayStr));
    const todaySales = todayBills.reduce((sum, b) => sum + b.total, 0);

    // Stock details
    const lowStock = products.filter(p => p.stock < 10);
    const outOfStock = products.filter(p => p.stock === 0);

    // 1. Sales Questions
    if (q.includes("sale") || q.includes("revenue") || q.includes("earn") || q.includes("sell") || q.includes("sold")) {
      return `### 📊 Sales Report
- **Today's Revenue:** $${todaySales.toFixed(2)}
- **Transactions Completed Today:** ${todayBills.length}
- **Average Bill Value:** $${todayBills.length > 0 ? (todaySales / todayBills.length).toFixed(2) : "0.00"}`;
    }

    // 2. Stock / Inventory Questions
    if (q.includes("stock") || q.includes("inventory") || q.includes("available") || q.includes("out of")) {
      let response = `### 📦 Inventory Status
- **Total Products Cataloged:** ${products.length}
- **Out of Stock Items:** ${outOfStock.length}
- **Low Stock Warnings (< 10 units):** ${lowStock.length}

`;
      if (outOfStock.length > 0) {
        response += `⚠️ **Out of Stock:**\n` + outOfStock.map(p => ` - ${p.name} (ID: ${p.productId})`).join("\n") + "\n\n";
      }
      if (lowStock.length > 0) {
        response += `⚠️ **Low Stock Alert:**\n` + lowStock.map(p => ` - ${p.name} (${p.stock} left)`).join("\n");
      }
      return response;
    }

    // 3. Help Questions
    if (q.includes("help") || q.includes("what can you") || q.includes("how to") || q.includes("features")) {
      return `### 🤖 I am your SmartShop AI assistant!
I can help you monitor and manage your store. Try asking:
- *"How much did we earn today?"*
- *"Show me out of stock items"*
- *"List low stock products"*
- *"What is our inventory size?"*
- *"Check sales summary"*`;
    }

    // 4. Default fallback
    return `### 🤖 SmartShop AI Assistant
I received your request: *"${queryText}"*. 

Currently, I can assist with queries about **Sales**, **Revenue**, **Low Stock Alerts**, and **Inventory status**. 

Try asking: **"How much sales today?"** or **"Show low stock items"**.`;
  }
};
