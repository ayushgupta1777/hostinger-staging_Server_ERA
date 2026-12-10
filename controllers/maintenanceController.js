import AppSetting from '../models/AppSetting.js';
import { AppError } from '../middleware/errorHandler.js';

const MAINTENANCE_SETTING_KEY = 'maintenance_mode';

export const toggleMaintenanceMode = async (req, res, next) => {
    try {
        const requestedValue = req.body?.maintenanceMode ?? req.body?.enabled;
        let maintenanceMode;

        if (typeof requestedValue === 'boolean') {
            maintenanceMode = requestedValue;
        } else if (requestedValue === undefined) {
            const currentSetting = await AppSetting.findOne({ key: MAINTENANCE_SETTING_KEY }).lean();
            maintenanceMode = currentSetting?.value !== true;
        } else {
            return next(new AppError('Maintenance mode must be a boolean', 400));
        }

        await AppSetting.findOneAndUpdate(
            { key: MAINTENANCE_SETTING_KEY },
            {
                $set: {
                    value: maintenanceMode,
                    description: 'Controls whether customer and admin API requests are blocked for maintenance.'
                }
            },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        );

        return res.json({
            success: true,
            data: {
                maintenanceMode,
                message: maintenanceMode ? 'App is now in MAINTENANCE MODE' : 'App is now LIVE'
            }
        });
    } catch (error) {
        return next(error);
    }
};

export const getMaintenanceStatus = async (req, res, next) => {
    try {
        const setting = await AppSetting.findOne({ key: MAINTENANCE_SETTING_KEY }).select('value').lean();
        const maintenanceMode = setting?.value === true;

        return res.json({
            success: true,
            data: {
                maintenanceMode,
                message: maintenanceMode ? 'The app is temporarily unavailable for maintenance.' : null
            }
        });
    } catch (error) {
        return next(error);
    }
};
