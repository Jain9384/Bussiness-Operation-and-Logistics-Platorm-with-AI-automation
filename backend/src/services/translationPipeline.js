const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Multi-Language Translation Pipeline v3 (Gemini API)
 * Supports: English, Tamil, Malayalam, Telugu, Hindi, Kannada
 *
 * KEY DESIGN PRINCIPLE:
 * AI responses use a structural marker (the red-diamond emoji) as section headers.
 * These headers (Key Data, Insights, Recommendations, Risk, etc.) are parsed by
 * the frontend to build rich interactive UI cards. The translation AI is explicitly
 * instructed to never translate these marker lines. Additionally, a post-processing
 * safety net restores them by position if the AI ignores the instruction.
 */
class TranslationPipeline {
    constructor() {
        const key = process.env.GEMINI_API_KEY;
        if (!key) {
            console.error('[TranslationPipeline] GEMINI_API_KEY is missing. Translation will be disabled.');
            this.genAI = null;
        } else {
            this.genAI = new GoogleGenerativeAI(key);
        }

        // ISO 639-1 code to internal name mapping
        this.isoMap = {
            'ta': 'tamil',
            'ml': 'malayalam',
            'te': 'telugu',
            'hi': 'hindi',
            'kn': 'kannada',
            'en': 'english'
        };

        // Per-language configuration for AI translation prompts
        this.languageConfig = {
            tamil: {
                name: 'Tamil',
                script: 'Tamil',
                style: 'Formal business Tamil. Use professional vocabulary. Keep all business terms accurate and precise.'
            },
            malayalam: {
                name: 'Malayalam',
                script: 'Malayalam',
                style: 'Formal Malayalam with business terminology. Use professional vocabulary appropriate for enterprise operations.'
            },
            telugu: {
                name: 'Telugu',
                script: 'Telugu',
                style: 'Professional Telugu with business terms. Use formal, authoritative vocabulary.'
            },
            hindi: {
                name: 'Hindi',
                script: 'Hindi (Devanagari)',
                style: 'Formal Hindi with standard business vocabulary. Use professional terms appropriate for enterprise reports.'
            },
            kannada: {
                name: 'Kannada',
                script: 'Kannada',
                style: 'Professional Kannada with business terminology. Use formal vocabulary appropriate for enterprise contexts.'
            }
        };
    }

    // --- Get a working Gemini model instance ---
    async getWorkingModel(systemInstruction) {
        if (!this.genAI) return null;
        const models = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash'];
        for (const name of models) {
            try {
                return this.genAI.getGenerativeModel({ model: name, systemInstruction });
            } catch (err) {
                continue;
            }
        }
        return null;
    }

    // --- Detect language and translate query to English for processing ---
    async detectLanguageAndTranslateToEnglish(query) {
        // Fast path: skip AI call for ASCII-only (likely English) queries
        if (!/[^\x00-\x7F]/.test(query)) {
            return { originalLanguage: 'english', englishQuery: query };
        }

        try {
            const systemInstruction =
                'You are a language detection and translation engine for a business operations platform.\n' +
                'Given the user text, identify the language. If it is English, return the text as-is.\n' +
                'If it is Tamil, Malayalam, Telugu, Hindi, or Kannada, translate it to English preserving business context.\n' +
                'Respond with a JSON object containing exactly two keys:\n' +
                '  "detected_language": one of "tamil", "english", "malayalam", "telugu", "hindi", "kannada"\n' +
                '  "english_translation": the English version of the input text';

            const model = await this.getWorkingModel(systemInstruction);
            if (!model) throw new Error('No working AI model available for language detection');

            const result = await model.generateContent({
                contents: [{ role: 'user', parts: [{ text: query }] }],
                generationConfig: {
                    temperature: 0.1,
                    responseMimeType: 'application/json'
                }
            });

            const parsed = JSON.parse(result.response.text());
            return {
                originalLanguage: (parsed.detected_language || 'english').toLowerCase(),
                englishQuery: parsed.english_translation || query
            };
        } catch (error) {
            console.error('[TranslationPipeline] Language detection failed:', error.message);
            return { originalLanguage: 'english', englishQuery: query };
        }
    }

    // --- Translate AI response to the user-selected language ---
    async translateToUserLanguage(englishText, targetLanguageCode) {
        const targetLanguage = this.isoMap[targetLanguageCode] || targetLanguageCode || 'english';

        if (!targetLanguage || targetLanguage === 'english') return englishText;

        const config = this.languageConfig[targetLanguage.toLowerCase()];
        if (!config) {
            console.warn('[TranslationPipeline] No config found for language:', targetLanguage);
            return englishText;
        }

        try {
            const systemInstruction =
                'You are a professional enterprise business report translator.\n' +
                'Translate the following English report into ' + config.name + ' (' + config.script + ').\n' +
                '\n' +
                'STRICT TRANSLATION RULES:\n' +
                '1. ' + config.style + '\n' +
                '2. Maintain ALL markdown formatting exactly as-is: headings, bullet points, bold (**text**), italic, tables.\n' +
                '3. Keep all numbers, currency (like Rs or rupee symbol), percentages, and dates in their original format.\n' +
                '4. Do NOT translate: product codes, order IDs, employee codes, or company names.\n' +
                '5. Maintain a professional, authoritative business tone throughout.\n' +
                '\n' +
                'CRITICAL - DO NOT TRANSLATE STRUCTURAL MARKER LINES:\n' +
                'The report contains section header lines that begin with a special section marker emoji.\n' +
                'These lines are MACHINE-READABLE TOKENS used to render the UI and MUST NOT be translated.\n' +
                'They include (but are not limited to):\n' +
                '  [marker] Key Data\n' +
                '  [marker] Insights\n' +
                '  [marker] Recommendations\n' +
                '  [marker] Risk\n' +
                '  [marker] Predictions\n' +
                '  [marker] Summary\n' +
                '  [marker] Order Details\n' +
                '  [marker] Employee Details\n' +
                '  [marker] Data Points\n' +
                '  [marker] Key Insights\n' +
                '  [marker] System Notification\n' +
                '  [marker] Employee Fleet Overview\n' +
                '  [marker] Inventory & Stock Monitor\n' +
                '  [marker] Order Pipeline Status\n' +
                '  [marker] Risk Assessment Scan\n' +
                '  [marker] Supplier Intelligence\n' +
                '  [marker] ML Prediction Engine\n' +
                '  [marker] Employee Performance Leaderboard\n' +
                '  [marker] Operational Status\n' +
                '  [marker] Inventory Valuation Summary\n' +
                'Rule: Translate ONLY lines that do NOT start with the section marker. Leave marker lines unchanged.';

            const model = await this.getWorkingModel(systemInstruction);
            if (!model) throw new Error('No working AI model available for translation');

            const result = await model.generateContent({
                contents: [{ role: 'user', parts: [{ text: englishText }] }],
                generationConfig: { temperature: 0.2 }
            });

            const translated = result.response.text();

            // Post-processing safety net: restore any 🔹 headers the AI might have changed
            return this.restoreStructuralHeaders(englishText, translated);
        } catch (error) {
            console.warn('[TranslationPipeline] AI translation failed, falling back to English response:', error.message);
            return englishText;
        }
    }

    // --- Safety net: restore 🔹 structural headers from the original by position ---
    restoreStructuralHeaders(originalEnglish, translated) {
        try {
            const MARKER = '\u{1F539}';
            const originalLines = originalEnglish.split('\n');
            const translatedLines = translated.split('\n');

            // Extract all structural marker lines from original, in order
            const originalStructural = originalLines.filter(line => line.trim().startsWith(MARKER));
            if (originalStructural.length === 0) return translated;

            // In the translated output, replace each 🔹 line with the corresponding
            // original 🔹 line (by sequential order)
            let structuralIndex = 0;
            const restoredLines = translatedLines.map(line => {
                if (line.trim().startsWith(MARKER)) {
                    const originalLine = originalStructural[structuralIndex];
                    structuralIndex++;
                    return originalLine !== undefined ? originalLine : line;
                }
                return line;
            });

            return restoredLines.join('\n');
        } catch (err) {
            console.error('[TranslationPipeline] Header restoration failed:', err.message);
            return translated;
        }
    }
}

module.exports = new TranslationPipeline();
