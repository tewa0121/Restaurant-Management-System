const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/restaurantController');

router.get('/', ctrl.getRestaurants);
router.post('/', ctrl.createRestaurant);
router.put('/:id', ctrl.updateRestaurant);
router.patch('/:id/favorite', ctrl.toggleFavorite);
router.delete('/:id', ctrl.deleteRestaurant);

module.exports = router;