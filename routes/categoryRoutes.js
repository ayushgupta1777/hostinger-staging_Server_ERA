// ============================================
// backend/routes/categoryRoutes.js
// MISSING ROUTES - Category routes
// ============================================
import express from 'express';
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryTree,
  getSubcategoriesByParent
} from '../controllers/categoryController.js';
import { protect, authorize } from '../middleware/auth.js';
import { maintenanceModeGate } from '../middleware/maintenanceMode.js';

const router = express.Router();

router.get('/', maintenanceModeGate, getCategories);
router.get('/tree', maintenanceModeGate, getCategoryTree);
router.get('/:id', maintenanceModeGate, getCategory);
router.get('/:parentId/subcategories', maintenanceModeGate, getSubcategoriesByParent);

// Admin routes; protect enforces the same gate for authenticated callers.
router.post('/', protect, authorize('admin'), createCategory);
router.put('/:id', protect, authorize('admin'), updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

export default router;
