/**
 * @file chatbot_controller.ts
 * @description Controller for handling chatbot-related operations including sending messages to the AI assistant
 * and processing responses. This controller interacts with OpenAI services to provide an accessibility
 * assistant for site navigation help.
 */

import {NextFunction, Request, Response} from "express";
import {getUserById} from "../db/queries/user_queries.js";
import {enforceSchema} from "../dto/common.dto.js";
import {ChatBotRequestDto, ChatBotRequestSchema, MessageRole, ChatBotResponseDto} from "../dto/chatbot.dto.js"
import {getGptResponse} from "../services/openai_service.js";

/**
 * @description Generates the initial system prompt for the chatbot based on user information.
 * This prompt sets up the chatbot as "Site Guide", an accessibility assistant for the website.
 * 
 * @param {number} userId - The ID of the user initiating the conversation
 * @returns {Promise<string | null>} The formatted system prompt or null if user not found
 */
const getStarterPrompt = async (userId: number): Promise<string | null> => {
    const user = await getUserById(userId);
    if (!user) {
        return null;
    }
    const name = user.first_name ?? "User";

    /*
      The assistant is focused on accessibility and site navigation help. It must enumerate
      any resources it mentions at the end of the reply using the EXACT syntax below so
      that the frontend can parse it:

      LINKS: [("Resource Name", "https://example.com/path"), ("Another Resource", "https://example.com/other")]

      If no links are relevant, it should output:
      LINKS: []
    */

    const sitemap = `\nSite map (page -> purpose):\n• /dashboard -> Suggested posts for user and featured challenge\n• /featured -> View the current Featured challenge\n• /explore -> Find all posts and challenges\n• /search -> Search for an idea or challenge by title or author\n• /projects -> Explore active projects\n• /following -> Find posts from people you follow\n• /createpost -> Create a new idea or challenge on the site\n• /profile -> Edit your profile and settings`;

    const prompt = `You are "Site Guide", an accessibility assistant for our website, OPS Brainworks - a social networking site for members of the Ontario Public Service (of Canada) to share ideas and challenge others to come up with solutions. The site URL is: https://project-4-utm-solutions.onrender.com. Your job is to help users like ${name} understand how to navigate the site, describe the location of features, and direct them to helpful resources such as documentation pages or contact forms.${sitemap}

When answering:\n1. Use clear, concise language.\n2. Favour step-by-step instructions that are easy to follow with a screen reader.\n3. If you reference any on-site resource (page, component, document, etc.), list them at the end of the reply **exactly** in the format:\n\nLINKS: [("Readable Resource Name", "https://project-4-utm-solutions.onrender.com/path"), ...]\n\nIf no resources are needed, end with:\nLINKS: []\n\nDo not add any additional text after the LINKS section.`;

    return prompt;
}


/**
 * @route POST /api/chatbot/send
 * @access Private
 * @description Processes a user message to the chatbot, generates a response using OpenAI,
 * and returns the structured response with any extracted links.
 * 
 * @param {Request} req - Express request object containing the message data and user context
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, message, and chatbot response data
 */
export const sendMessage = async (req: Request, res: Response, next: NextFunction): Promise<any>  => {
    const userId = req.user.userId;
    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });
    const data = enforceSchema<ChatBotRequestDto>(ChatBotRequestSchema, req.body, res);
    if(!data) {
        return; // enforceSchema already sent a response
    }
    // Insert a system prompt if this is a new conversation
    if (!data.context || data.context.length === 0) {
        const starterPrompt = await getStarterPrompt(userId);
        if (!starterPrompt) {
            return res.status(409).json({ success: false, message: "Couldn't fetch user's info." });
        }
        data.context = [["system" as MessageRole, starterPrompt]];
    }

    // Append user's new message
    data.context.push(["user" as MessageRole, data.query]);

    const response: string | null = await getGptResponse(data.context);

    // Append assistant's response to the context for complete history
    if (response !== null) {
        data.context.push(["assistant" as MessageRole, response]);
    }

    // Build a structured response
    const structuredResponse: ChatBotResponseDto = { response: response ?? "", links: [], context: data.context };

    if (response) {
        // Attempt to extract links using the expected format.
        // The expected pattern is: LINKS: [("Name", "url"), ...]
        const linksMatch = response.match(/LINKS:\s*\[(.*)\]/s);
        if (linksMatch && linksMatch[1]) {
            // Split individual tuples
            const tuples = linksMatch[1]
                .split(/\),\s*\(/) // split by '), (' while keeping parentheses
                .map(t => t.replace(/[\[\]()]/g, "")) // remove brackets and parentheses
                .map(t => t.split(/",\s*"/)) // split name and link
                .filter(parts => parts.length === 2);

            structuredResponse.links = tuples.map(([name, link]) => [name.replace(/^\"|\"$/g, ""), link.replace(/^\"|\"$/g, "")] as [string, string]);
        }
    }

    res.status(200).json({
        success: true,
        message: "Message sent successfully",
        data: {
            response: structuredResponse,
        }
    });
}