import type { Request, Response, NextFunction } from "express";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      res.status(401).json({
        success: false,
        message: "No token provided",
      });
      return;
    }

    // TODO: Verify JWT token
    // TODO: Get user from database
    // TODO: Attach user to request object

    // Mock user for now
    (req as any).user = {
      id: "demo_user_id",
      email: "demo@example.com",
      name: "Demo User",
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid token",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
