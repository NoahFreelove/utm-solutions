
// allow requests to have a user property
declare global {
    namespace Express {
      interface Request {
        user?: string | JwtPayload;
      }
    }
}

export {};
