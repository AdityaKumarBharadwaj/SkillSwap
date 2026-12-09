const axios = require('axios');
const Skill = require('../models/Skills');

const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const MAX_HISTORY_TURNS = 8;

const formatSkillsForPrompt = (skills) => {
    if (!skills.length) {
        return 'No skills are currently listed in the database.';
    }

    return skills
        .map((skill, index) => {
            const ownerName = skill.user?.name || 'Community Member';
            const location = skill.location || skill.user?.location || 'Remote/Unspecified';
            return `${index + 1}. "${skill.title}" [${skill.category}] by ${ownerName} (${location}) — ${skill.description}`;
        })
        .join('\n');
};

const buildSystemPrompt = (skills, userName) => {
    const userLine = userName
        ? `The user currently chatting is ${userName}.`
        : 'The user is currently browsing SkillSwap as a guest.';

    return [
        'You are SwapBot, the friendly AI assistant for SkillSwap, a community time-banking & skill-sharing web app.',
        userLine,
        'How SkillSwap works:',
        '- Users offer skills they can teach or help with in categories: Education, Household, Tech, Art, Sports, Other.',
        '- Users spend 1 Time Credit to request a skill from another member and earn Time Credits by helping others.',
        '- Users can browse skills on Home, post a new skill on Add Skill, and manage incoming/outgoing requests on Profile.',
        '',
        'Live skills currently available in the SkillSwap database:',
        formatSkillsForPrompt(skills),
        '',
        'Instructions:',
        '- Keep replies concise, helpful, and easy to read (2-4 short sentences or bullet points).',
        '- Only recommend skills and member names that appear in the live list above. Never invent fake listings.',
        '- If no matching skill exists, tell the user honestly and suggest posting a request or checking back later.'
    ].join('\n');
};

const buildFallbackReply = (message, skills) => {
    const lower = message.toLowerCase();

    if (lower.includes('credit') || lower.includes('how') && lower.includes('work')) {
        return 'SkillSwap uses Time Credits: you earn credits by sharing your skills and spend 1 Time Credit whenever you request to learn a skill from another member. You can view your balance in the navbar or on your Profile page.';
    }

    if (lower.includes('add') || lower.includes('offer') || lower.includes('post')) {
        return 'To offer a skill, log in and go to "Add Skill", enter a title, category (Education, Household, Tech, Art, Sports, or Other), description, and location, then submit.';
    }

    const stopWords = new Set(['who', 'what', 'where', 'can', 'find', 'show', 'teach', 'learn', 'about', 'with', 'for', 'the', 'any', 'skill', 'skills', 'is', 'are', 'me', 'a', 'an', 'in', 'on', 'to', 'how', 'do', 'i']);
    const keywords = lower
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((word) => word.length > 1 && !stopWords.has(word));

    const matched = keywords.length
        ? skills.filter((skill) => {
            const haystack = `${skill.title} ${skill.description} ${skill.category} ${skill.location} ${skill.user?.name || ''}`.toLowerCase();
            return keywords.some((kw) => haystack.includes(kw));
        })
        : [];

    if (matched.length > 0) {
        const top = matched.slice(0, 3).map(
            (s) => `• ${s.title} (${s.category}) by ${s.user?.name || 'Member'} in ${s.location}`
        );
        return `Here are matching skills currently on SkillSwap:\n${top.join('\n')}`;
    }

    if (skills.length > 0) {
        const sample = skills.slice(0, 3).map((s) => `${s.title} (${s.category})`).join(', ');
        return `I can help you discover skills or explain how SkillSwap works! Currently available skills include: ${sample}. Try asking about a category like Tech, Art, or Education.`;
    }

    return 'Welcome to SkillSwap! Ask me how Time Credits work, how to offer a skill, or search for skills once members add listings.';
};

const toGeminiContents = (history, currentMessage) => {
    const recentHistory = Array.isArray(history) ? history.slice(-MAX_HISTORY_TURNS) : [];
    const normalized = recentHistory
        .filter((item) => item && typeof item.text === 'string' && item.text.trim())
        .map((item) => ({
            role: item.role === 'user' ? 'user' : 'model',
            parts: [{ text: item.text.trim() }]
        }));

    // Gemini multi-turn contents must begin with a user turn
    while (normalized.length > 0 && normalized[0].role !== 'user') {
        normalized.shift();
    }

    normalized.push({
        role: 'user',
        parts: [{ text: currentMessage }]
    });

    return normalized;
};

const chatWithBot = async (req, res) => {
    const rawMessage = req.body?.message;
    const message = typeof rawMessage === 'string' ? rawMessage.trim() : '';

    if (!message) {
        return res.status(400).json({ message: 'Please enter a message.' });
    }

    if (message.length > 1000) {
        return res.status(400).json({ message: 'Message is too long (max 1000 characters).' });
    }

    let skills = [];
    try {
        skills = await Skill.find()
            .populate('user', 'name location')
            .sort({ createdAt: -1 })
            .limit(25);
    } catch (dbError) {
        console.error('Chatbot DB lookup error:', dbError.message);
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.json({
            reply: buildFallbackReply(message, skills),
            source: 'fallback'
        });
    }

    try {
        const systemPrompt = buildSystemPrompt(skills, req.body?.userName);
        const contents = toGeminiContents(req.body?.history, message);

        const { data } = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
            {
                system_instruction: {
                    parts: [{ text: systemPrompt }]
                },
                contents,
                generationConfig: {
                    temperature: 0.5,
                    maxOutputTokens: 400
                }
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': apiKey
                },
                timeout: 15000
            }
        );

        const reply = data?.candidates?.[0]?.content?.parts
            ?.map((part) => part.text || '')
            .join('')
            .trim();

        if (!reply) {
            return res.json({
                reply: buildFallbackReply(message, skills),
                source: 'fallback'
            });
        }

        return res.json({ reply, source: 'gemini' });
    } catch (error) {
        console.error('Gemini API error, using fallback:', error.response?.data || error.message);
        return res.json({
            reply: buildFallbackReply(message, skills),
            source: 'fallback'
        });
    }
};

module.exports = { chatWithBot };
