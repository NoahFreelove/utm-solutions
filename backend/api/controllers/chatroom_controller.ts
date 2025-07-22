/**
 * @file chatroom_controller.ts
 * @description Controller for handling chatroom-related operations including creating chatrooms,
 * retrieving chatrooms for projects, getting messages for a chatroom, and creating new messages.
 * This controller interacts with the database through various query and action functions to manage
 * chatroom functionality within projects.
 */

import { Request, Response, NextFunction } from "express";
import { enforceSchema, IdRequestParams, idRequestParams, tryParse } from "../dto/common.dto.js";
import { checkProjectMembership } from "../db/actions/project_actions.js";
import { createChatroom } from "../db/actions/chatroom_actions.js";
import { getChatroomsByProjectId, getChatroomById } from "../db/queries/chatroom_queries.js";
import { getCommentsByChatroomId } from "../db/queries/comment_queries.js";
import { createComment } from "../db/actions/comment_actions.js";
import { fillCommentInfo } from "./comment_controller.js";
import { ChatroomCreateDto, ChatroomCreateSchema, ChatroomMessageCreateDto, ChatroomMessageCreateSchema, ChatroomMessagesQuerySchema, ChatroomMessagesQueryDto } from "../dto/chatroom.dto.js";

/**
 * @route GET /api/chatroom/by_project/:id
 * @access Private
 * @description Retrieves all chatrooms associated with a specific project.
 * Verifies that the requesting user is a member of the project before returning data.
 * 
 * @param {Request} req - Express request object containing project ID in params
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and chatrooms data
 */
export const getChatroomsForProject = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const reqParams: IdRequestParams | null = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (reqParams === null) return;

        const userId = req.user.userId;
        const { isMember } = await checkProjectMembership(userId, reqParams.id);
        if (!isMember && req.user.adminLevel === 0) {
            return res.status(403).json({ success: false, message: "Forbidden" });
        }

        const rooms = await getChatroomsByProjectId(reqParams.id);
        return res.status(200).json({ success: true, data: rooms });
    } catch (error) {
        next(error);
    }
};

/**
 * @route POST /api/chatroom/create
 * @access Private
 * @description Creates a new chatroom for a project.
 * Verifies that the requesting user is a member of the project before creating the chatroom.
 * 
 * @param {Request} req - Express request object containing chatroom creation data in the body
 *                       (projectId, title)
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and created chatroom data
 */
export const createChatroomHandler = async (req: Request, res: Response, next: NextFunction) => {
    const data = enforceSchema<ChatroomCreateDto>(ChatroomCreateSchema, req.body, res);
    if (!data) return;

    try {
        const userId = req.user.userId;
        const { isMember } = await checkProjectMembership(userId, data.projectId);
        if (!isMember && req.user.adminLevel === 0) {
            return res.status(403).json({ success: false, message: "Forbidden" });
        }
        const room = await createChatroom(data.projectId, data.title);
        return res.status(201).json({ success: true, data: room });
    } catch (error) {
        next(error);
    }
};

/**
 * @route GET /api/chatroom/messages/:id
 * @access Private
 * @description Retrieves messages (comments) for a specific chatroom with pagination support.
 * Verifies that the requesting user is a member of the associated project before returning data.
 * Handles anonymity based on project reveal status.
 * 
 * @param {Request} req - Express request object containing chatroom ID in params and pagination params in query
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and messages data
 */
export const getMessagesForChatroom = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const reqParams = tryParse<IdRequestParams>(idRequestParams, req.params, res);
        if (!reqParams) return;

        const queryParams = enforceSchema<ChatroomMessagesQueryDto>(ChatroomMessagesQuerySchema, req.query, res);
        if(!queryParams) return;

        const chatroom = await getChatroomById(reqParams.id);
        if (!chatroom) return res.status(404).json({ success: false, message: "Chatroom not found" });

        const userId = req.user.userId;
        const { isMember, isRevealed } = await checkProjectMembership(userId, chatroom.projectId);
        if (!isMember && req.user.adminLevel === 0) {
            return res.status(403).json({ success: false, message: "Forbidden" });
        }

        const forceAnonymous = !isRevealed;
        const rawComments = await getCommentsByChatroomId(chatroom.id, queryParams.limit, queryParams.offset);
        const processed = [];
        for (const c of rawComments) {
            const filled = await fillCommentInfo(c, { forceAnonymous });
            if (filled) processed.push(filled);
        }
        return res.status(200).json({ success: true, data: processed });
    } catch (error) {
        next(error);
    }
};

/**
 * @route POST /api/chatroom/message
 * @access Private
 * @description Creates a new message (comment) in a chatroom.
 * Verifies that the requesting user is a member of the associated project before creating the message.
 * Handles anonymity based on project reveal status.
 * 
 * @param {Request} req - Express request object containing message creation data in the body
 *                       (chatroomId, bodyMd, isAnonymous, parentId)
 * @param {Response} res - Express response object used to send back HTTP responses
 * @param {NextFunction} next - Express next middleware function
 * @returns {Promise<any>} JSON response with status code, success flag, and created message data
 */
export const createMessageHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = enforceSchema<ChatroomMessageCreateDto>(ChatroomMessageCreateSchema, req.body, res);
        if (!data) return;

        const chatroom = await getChatroomById(data.chatroomId);
        if (!chatroom) return res.status(404).json({ success: false, message: "Chatroom not found" });

        const userId = req.user.userId;
        const { isMember, isRevealed } = await checkProjectMembership(userId, chatroom.projectId);
        if (!isMember && req.user.adminLevel === 0) {
            return res.status(403).json({ success: false, message: "Forbidden" });
        }

        const isAnonymous = !isRevealed ? true : (data.isAnonymous ?? false);

        const comment = await createComment(userId, data.bodyMd, isAnonymous, { chatroomId: data.chatroomId, parentId: data.parentId });
        const filled = await fillCommentInfo(comment, { forceAnonymous: !isRevealed });
        res.status(201).json({ success: true, data: filled });
        // optional notifications, not implementing yet
    } catch (error) {
        next(error);
    }
}; 