import express from 'express';
import {
  globalSearch,
  searchByCategory,
  getSubcategoriesByParent,
  getSearchSuggestions
} from '../controllers/searchController.js';
import { maintenanceModeGate } from '../middleware/maintenanceMode.js';

const router = express.Router();

// Public discovery endpoints must stop returning catalog data during maintenance.
router.get('/', maintenanceModeGate, globalSearch);
router.get('/suggestions', maintenanceModeGate, getSearchSuggestions);
router.get('/category/:categoryId', maintenanceModeGate, searchByCategory);
router.get('/category/:parentId/subcategories', maintenanceModeGate, getSubcategoriesByParent);

export default router;
