import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppSetting from '../models/AppSetting.js';

const MAINTENANCE_SETTING_KEY = 'maintenance_mode';

/**
 * Protect routes - user must be authenticated
 */
export const protect = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;
    const token = authorization?.startsWith('Bearer ')
      ? authorization.split(' ')[1]
      : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: error.name === 'TokenExpiredError'
          ? 'Token is invalid or expired'
          : 'Token is invalid or expired'
      });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User account is deactivated'
      });
    }

    req.user = user;

    // Keep the developer console available so developers can check status and
    // turn maintenance mode off. All other authenticated roles are gated.
    if (user.role !== 'developer') {
      const maintenanceSetting = await AppSetting.findOne({ key: MAINTENANCE_SETTING_KEY })
        .select('value')
        .lean();

      if (maintenanceSetting?.value === true) {
        return res.status(503).json({
          success: false,
          maintenanceMode: true,
          message: 'The app is temporarily unavailable for maintenance.'
        });
      }
    }

    return next();
  } catch (error) {
    return next(error);
  }
};

/**
 * Check if user has required role
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route`
      });
    }
    next();
  };
};
