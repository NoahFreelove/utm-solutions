import { Request, Response, NextFunction } from "express";
import { enforceSchema } from "../dto/common.dto.js";
import { SearchQueryDto, SearchQuerySchema } from "../dto/search.dto.js";
import { searchIdeasAndChallenges, searchProjects, searchPeople } from "../db/queries/search_queries.js";

export const search = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const params: SearchQueryDto | null = enforceSchema<SearchQueryDto>(SearchQuerySchema, req.query, res);
        if (!params) return;

        const query = params.q.trim();
        const limit = params.limit ?? 10;
        const skip = params.skip ?? 0;

        // Fetch results in parallel for better performance
        const [postResults, projectResults, peopleResults] = await Promise.all([
            searchIdeasAndChallenges(query, limit, skip),
            searchProjects(query, limit, skip),
            searchPeople(query, limit, skip),
        ]);

        const ideas = postResults.filter((p) => p.type === "idea");
        const challenges = postResults.filter((p) => p.type === "challenge");

        return res.status(200).json({
            success: true,
            message: "Search results fetched successfully",
            data: {
                ideas,
                challenges,
                projects: projectResults,
                people: peopleResults,
            },
        });
    } catch (error) {
        next(error);
    }
}; 