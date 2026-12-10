import AppSetting from '../models/AppSetting.js';

const MAINTENANCE_SETTING_KEY = 'maintenance_mode';
const MAINTENANCE_MESSAGE = 'The app is temporarily unavailable for maintenance.';

/**
 * Reject public storefront requests while maintenance mode is enabled.
 * Protected routes are also checked in auth middleware; this middleware is
 * for public routes that otherwise have no authentication middleware.
 */
export const maintenanceModeGate = async (req, res, next) => {
  try {
    const setting = await AppSetting.findOne({ key: MAINTENANCE_SETTING_KEY })
      .select('value')
      .lean();

    if (setting?.value === true) {
      res.set('Cache-Control', 'no-store');
      return res.status(503).json({
        success: false,
        maintenanceMode: true,
        message: MAINTENANCE_MESSAGE
      });
    }

    return next();
  } catch (error) {
    return next(error);
  }
};
